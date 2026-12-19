/**
 * Furigana (readings above kanji) for a Japanese child who chose 漢字＋ふりがな.
 *
 * Three parts:
 *  1. `align(text, kana)`: pairs the two spellings of one sentence (docs/i18n/lang/ja.md) and
 *     says which kana belong to which run of kanji. Pure.
 *  2. A registry `shown string -> segments`. `i18n.lookup` fills it for dictionary texts (aligned
 *     as TEMPLATES, variables filled afterwards, so a name or a task title is never annotated and
 *     never disturbs the alignment); `registerReading` fills it for catalogue names from the API;
 *     `registerSegments` for what lib/format.ts writes (dates, weekdays, relative days). A variable
 *     that is such a formatted string, or a number before a counter the kana spelling keeps in
 *     kanji ("{count}日"), brings its readings into the sentence (lib/jaReadings.ts).
 *  3. `startFurigana()`: one MutationObserver that shows registered strings as ruby. Screens keep
 *     rendering plain `{t('key')}` text nodes.
 *
 * How the DOM part stays out of Svelte's way (checked against svelte 5.59: `set_text` in
 * internal/client/render.js, `remove_effect_dom` / `move_effect` in reactivity/effects.js,
 * `move` in dom/blocks/each.js):
 *  - Svelte keeps a reference to every dynamic text node and writes `nodeValue` only when the new
 *    string differs from its own cache (a symbol property on the node), never from what the node
 *    holds. So the node may be emptied by us: Svelte still writes exactly when the text changes,
 *    and that write arrives here as a characterData record.
 *  - Svelte removes and moves a block by walking `nextSibling` from the block's first node to its
 *    last, and inserts with `anchor.before()` where the anchor is a node of its own. So its nodes
 *    are never moved, wrapped or removed here. The ruby lives in a companion <span data-furi>
 *    placed right AFTER the emptied text node: inside a block it is removed with the block; after
 *    a block's last node it is left behind or left out of a move, which the sweep below repairs
 *    (companion follows its node; a node that left the document gets its string back and loses
 *    its companion, so a block parked outside the document comes back complete).
 *  - `element.textContent = …` (static single-expression elements, cleared each blocks) drops
 *    node and companion together and gives a new text node, which is handled as new.
 *  - Our own DOM writes are never seen as Svelte's: every pass ends with `takeRecords()`, and
 *    everything between the delivery of records and that call is synchronous.
 * Whatever does not match a registered string stays as Svelte rendered it: plain kanji.
 *
 * Screen readers: Chromium exposes <rt> differently per version and platform (ignored, or as a
 * description read after the base), and aria-hidden on <rt> alone is not honoured everywhere. So
 * the companion holds two children: the ruby, aria-hidden as a whole, and the plain sentence in
 * a visually hidden span. The sentence is read once, as in 漢字 mode. Attributes (aria-label,
 * placeholder, alt, title) are strings from `t()` and stay plain.
 */

import { countValue } from './jaReadings.js';

export type Segment = string | { base: string; reading: string };

const HAN = /^[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF々〆]$/;
const HAS_HAN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const KANA_ONLY = /^[\u3041-\u3096\u309D\u309E\u30A1-\u30FA\u30FC-\u30FE]+$/;
/** A reading never begins with these (small kana, ん, the long vowel mark, iteration marks). */
const NOT_FIRST = /^[ぁぃぅぇぉっゃゅょゎんァィゥェォッャュョヮンー\u309D\u309E\u30FD\u30FE]/;
const SPACE = /\s/;
/** Longest reading tried for one kanji (こころざし, うけたまわ are 5). */
const MAX_PER_KANJI = 6;

/** Same length as the input: katakana as hiragana, full-width ASCII as ASCII, both wave dashes as one. */
function fold(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0x30a1 && c <= 0x30f6) out += String.fromCharCode(c - 0x60);
    else if (c >= 0xff01 && c <= 0xff5e) out += String.fromCharCode(c - 0xfee0);
    else if (c === 0x301c) out += '~';
    else out += s[i];
  }
  return out;
}

interface Token {
  raw: string;
  kind: 'han' | 'lit' | 'space';
  folded: string;
}

function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const raw of text.match(/\{\w+\}|[\s\S]/g) ?? []) {
    const kind = raw.length === 1 && HAN.test(raw) ? 'han' : SPACE.test(raw) ? 'space' : 'lit';
    out.push({ raw, kind, folded: fold(raw) });
  }
  return out;
}

export interface Alignment {
  /** null: the two spellings do not pair up (the text is then shown without readings). */
  segments: Segment[] | null;
  /** More than one way to give the kana to the kanji; the first (shortest readings first) is used. */
  ambiguous: boolean;
  /** Where the pairing stopped, for the report. */
  reason?: string;
}

/**
 * Pairs `text` (kanji spelling) with `kana` (kana spelling with spaces between phrases).
 * Everything in `text` that is not kanji (kana, digits, Latin, punctuation, `{placeholders}`)
 * must be found in `kana` as it is (katakana = hiragana, full width = half width, spaces
 * ignored); a kanji that `kana` keeps (日, 分, 人 after a number) pairs with itself and gets no
 * reading; any other run of kanji takes the kana between its neighbours, as one reading for the
 * run. Backtracks where a reading could end in more than one place.
 */
export function alignDetailed(text: string, kana: string): Alignment {
  const toks = tokens(text);
  const k = kana.replace(/\s+/g, '');
  const kf = fold(k);
  const n = toks.length;
  const width = k.length + 1;
  // ways[(i * width + j) * 2 + afterGroup]: 0, 1 or 2 (= more than one); -1 = not computed.
  const ways = new Int8Array(n * width * 2 + 2).fill(-1);
  let deepest = 0;

  /** Readings tried for the kanji run that starts at token i: [next token, next kana index]. */
  function* groups(i: number, j: number): Generator<[number, number]> {
    for (let e = i; e < n && toks[e]!.kind === 'han'; e++) {
      const count = e - i + 1;
      const max = Math.min(count * MAX_PER_KANJI, k.length - j);
      for (let len = count; len <= max; len++) {
        const reading = k.slice(j, j + len);
        if (!KANA_ONLY.test(reading)) break;
        if (NOT_FIRST.test(reading)) break;
        yield [e + 1, j + len];
      }
    }
  }

  function count(i: number, j: number, afterGroup: 0 | 1): number {
    if (i > deepest) deepest = i;
    if (i === n) return j === k.length ? 1 : 0;
    const slot = (i * width + j) * 2 + afterGroup;
    const known = ways[slot]!;
    if (known >= 0) return known;
    const tok = toks[i]!;
    let total = 0;
    if (tok.kind === 'space') total = count(i + 1, j, afterGroup);
    else if (tok.kind === 'lit') total = kf.startsWith(tok.folded, j) ? count(i + 1, j + tok.raw.length, 0) : 0;
    else {
      if (k[j] === tok.raw) total += count(i + 1, j + 1, 0);
      // Two readings side by side inside one run of kanji could be cut anywhere: one reading per run.
      if (!afterGroup) {
        for (const [ni, nj] of groups(i, j)) {
          if (total >= 2) break;
          total += count(ni, nj, 1);
        }
      }
    }
    return (ways[slot] = Math.min(total, 2));
  }

  let total: number;
  try {
    total = count(0, 0, 0);
  } catch {
    total = 0; // a text long enough to exhaust the stack: no readings
  }
  if (!total) {
    const at = toks.slice(0, deepest).map((t) => t.raw).join('');
    return { segments: null, ambiguous: false, reason: `no pairing after "${at.slice(-12)}"` };
  }

  const segments: Segment[] = [];
  const plain = (s: string) => {
    const last = segments.length - 1;
    if (typeof segments[last] === 'string') segments[last] += s;
    else segments.push(s);
  };
  let i = 0;
  let j = 0;
  let afterGroup: 0 | 1 = 0;
  while (i < n) {
    const tok = toks[i]!;
    if (tok.kind === 'space') {
      plain(tok.raw);
      i++;
    } else if (tok.kind === 'lit' || (k[j] === tok.raw && count(i + 1, j + 1, 0))) {
      plain(tok.raw);
      i++;
      j += tok.raw.length;
      afterGroup = 0;
    } else {
      let next: [number, number] | undefined;
      if (!afterGroup) for (const g of groups(i, j)) if (count(g[0], g[1], 1)) { next = g; break; } // prettier-ignore
      if (!next) return { segments: null, ambiguous: false, reason: 'internal' };
      segments.push({ base: toks.slice(i, next[0]).map((t) => t.raw).join(''), reading: k.slice(j, next[1]) }); // prettier-ignore
      [i, j] = next;
      afterGroup = 1;
    }
  }
  return { segments, ambiguous: total > 1 };
}

/** The text cut into plain parts and kanji runs with their reading; the whole text unannotated when the spellings do not pair. */
export function align(text: string, kana: string): Segment[] {
  const segments = alignDetailed(text, kana).segments;
  return segments?.length ? segments : [text];
}

const hasRuby = (segments: readonly Segment[]): boolean => segments.some((s) => typeof s !== 'string');
const baseOf = (segments: readonly Segment[]): string => segments.map((s) => (typeof s === 'string' ? s : s.base)).join('');

// ---------------------------------------------------------------- registry

type Entry = string | Partial<Record<string, string>>;
type Vars = Record<string, string | number>;

const LIMIT = 2000;
/** Shown string -> its segments; only strings that have a reading. Oldest use first. */
const registry = new Map<string, readonly Segment[]>();
/** Template pair -> its segments (null: the two spellings do not pair). */
const templates = new Map<string, { segments: readonly Segment[]; plain: boolean; counter: boolean } | null>();
let byLength: string[] | null = null;
let onNewEntry: (() => void) | null = null;
/** Strings written by lib/format.ts (a date, 昨日, 7日) -> segments, for when one is a variable of a dictionary text. */
const formatted = new Map<string, readonly Segment[]>();
const FORMATTED_LIMIT = 500;

/** Reads a number with the counter kanji that follows its placeholder ("{count}日" with 7: 7日 = なのか). */
export interface CounterReader {
  kanji: ReadonlySet<string>;
  read: (n: number, kanji: string) => Segment[] | null;
}
let counters: CounterReader | null = null;
/** Set with the Japanese reading tables (i18n.svelte.ts); null: counters after numbers stay unread. */
export function setCounterReader(reader: CounterReader | null): void {
  counters = reader;
  templates.clear();
}

function remember(shown: string, segments: readonly Segment[]): void {
  const fresh = !registry.delete(shown);
  registry.set(shown, segments);
  if (!fresh) return;
  if (registry.size > LIMIT) registry.delete(registry.keys().next().value!);
  byLength = null;
  onNewEntry?.();
}

/** `{var}` directly before a counter kanji in a plain part of a template. */
function hasCounter(segments: readonly Segment[]): boolean {
  const known = counters?.kanji;
  if (!known) return false;
  return segments.some((s) => typeof s === 'string' && [...s.matchAll(/\{\w+\}(\p{Script=Han})/gu)].some((m) => known.has(m[1]!)));
}

/**
 * The template cut into segments. Null: the spellings do not pair. A template without any reading
 * of its own comes back with `plain` set: it is worth filling only when a variable brings one.
 */
function paired(text: string, kana: string): { segments: readonly Segment[]; plain: boolean; counter: boolean } | null {
  const id = `${text}\u0000${kana}`;
  let hit = templates.get(id);
  if (hit === undefined) {
    const found: readonly Segment[] | null = HAS_HAN.test(text) ? alignDetailed(text, kana).segments : text.replace(/\s+/g, '') === kana.replace(/\s+/g, '') ? [text] : null;
    hit = found ? { segments: found, plain: !hasRuby(found), counter: hasCounter(found) } : null;
    if (templates.size > LIMIT) templates.clear();
    templates.set(id, hit);
  }
  return hit;
}

/** A plain part of a template with its variables filled in; formatted values and counted numbers bring their readings. */
function filled(part: string, vars: Vars | undefined, out: Segment[]): void {
  const plain = (s: string): void => {
    if (!s) return;
    const last = out.length - 1;
    if (typeof out[last] === 'string') out[last] += s;
    else out.push(s);
  };
  if (!vars) return plain(part);
  let pos = 0;
  for (const m of part.matchAll(/\{(\w+)\}/g)) {
    plain(part.slice(pos, m.index));
    pos = m.index + m[0].length;
    const name = m[1]!;
    if (!(name in vars)) {
      plain(m[0]);
      continue;
    }
    const value = vars[name]!;
    const next = part[pos];
    const n = next !== undefined && counters?.kanji.has(next) ? countValue(value) : null;
    const read = n === null ? null : counters!.read(n, next!);
    const known = read ?? (typeof value === 'string' ? formatted.get(value) : undefined);
    if (known) {
      for (const s of known) {
        if (typeof s === 'string') plain(s);
        else out.push(s);
      }
    } else plain(String(value));
    if (read) pos++;
  }
  plain(part.slice(pos));
}

let pluralRule: Intl.PluralRules | undefined;
function form(entry: Entry, vars: Vars | undefined): string | undefined {
  if (typeof entry === 'string') return entry;
  pluralRule ??= new Intl.PluralRules('ja');
  return entry[pluralRule.select(Math.abs(Number(vars?.count ?? 0)))] ?? entry.other;
}

/**
 * A catalogue name with its kana twin from the API (`nameKana`, `titleKana`, `albumNameKana`):
 * wherever exactly this name is shown on a child's screen in furigana mode, it gets readings.
 * Call it while rendering, with the same string that goes into the template. No twin, or twins
 * that do not pair: the name stays plain.
 */
export function registerReading(text: string, kana: string | undefined): void {
  if (!kana || !text) return;
  const hit = paired(text, kana);
  if (hit && !hit.plain) remember(text, hit.segments);
}

/**
 * A string lib/format.ts wrote from Intl output (a date, a weekday, 昨日, 3日前) with its readings:
 * shown with them wherever it stands alone, and inside a dictionary text it is a variable of.
 */
export function registerSegments(shown: string, segments: readonly Segment[]): void {
  if (!shown || !hasRuby(segments) || baseOf(segments) !== shown) return;
  remember(shown, segments);
  if (!formatted.has(shown) && formatted.size >= FORMATTED_LIMIT) formatted.clear();
  formatted.set(shown, segments);
}

/**
 * A dictionary text that lib/format.ts returns to be put into another text (`days(7)` = 7日 into
 * "{days}連続で…"): its readings go with it.
 */
export function registerFormatted(shown: string): void {
  const segments = registry.get(shown);
  if (segments) registerSegments(shown, segments);
}

/** Whether a variable would bring readings into a text that has none of its own. */
export function bringsReadings(vars: Vars | undefined): boolean {
  if (!vars || !formatted.size) return false;
  for (const name in vars) if (formatted.has(vars[name] as string)) return true;
  return false;
}

/**
 * A dictionary text as it was just rendered: `shown` is the filled string, `text` and `kana` the
 * entries of the two Japanese dictionaries (plural entries: the form for `vars.count`).
 */
export function registerEntry(shown: string, text: Entry | undefined, kana: Entry | undefined, vars?: Vars): void {
  if (text == null || kana == null) return;
  const textForm = form(text, vars);
  const kanaForm = form(kana, vars);
  if (!textForm || !kanaForm) return;
  const template = paired(textForm, kanaForm);
  if (!template) return;
  // No reading of its own: only a counted number or a formatted variable can bring one.
  if (template.plain && !template.counter && !bringsReadings(vars)) return;
  const segments: Segment[] = [];
  for (const s of template.segments) {
    if (typeof s === 'string') filled(s, vars, segments);
    else segments.push(s);
  }
  // Anything unexpected in the filling (the lookup fell back to another dictionary): no readings.
  if (!hasRuby(segments) || baseOf(segments) !== shown) return;
  if (!shown.includes('<')) return remember(shown, segments);
  // A text with markup (`tHtml`, rendered with {@html}) reaches the DOM as one text node per piece between tags.
  let piece: Segment[] = [];
  const close = () => {
    const last = piece.length - 1;
    if (typeof piece[0] === 'string') piece[0] = piece[0].trimStart();
    if (typeof piece[last] === 'string') piece[last] = (piece[last] as string).trimEnd();
    if (hasRuby(piece)) remember(baseOf(piece), piece.filter((s) => s !== ''));
    piece = [];
  };
  for (const segment of segments) {
    if (typeof segment !== 'string') piece.push(segment);
    else {
      segment.split(/<[^>]*>/).forEach((part, i) => {
        if (i) close();
        if (part) piece.push(part);
      });
    }
  }
  close();
}

const JAPANESE = /[\u3041-\u3096\u30A1-\u30FA\u30FC\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF々]/;

/**
 * Segments for the content of one text node, or null when nothing in it is registered. The node
 * may be one registered string (spaces around it allowed) or several texts in one node
 * (`{t('a')} · {name}`): registered strings are then looked for inside it, longest first. A
 * string found inside a longer text counts only when it is at least two characters and does
 * not continue a Japanese word on either side, so a reading is not put on part of a task title.
 */
export function segmentsFor(content: string): Segment[] | null {
  if (!HAS_HAN.test(content)) return null;
  const core = content.trim();
  const whole = registry.get(core);
  if (whole) {
    const start = content.indexOf(core);
    const out: Segment[] = [...whole];
    if (start > 0) out.unshift(content.slice(0, start));
    if (start + core.length < content.length) out.push(content.slice(start + core.length));
    return out;
  }
  byLength ??= [...registry.keys()].filter((s) => s.length >= 2).sort((a, b) => b.length - a.length);
  const found: { at: number; text: string }[] = [];
  const taken = new Uint8Array(content.length);
  for (const text of byLength) {
    if (text.length >= content.length) continue;
    for (let at = content.indexOf(text); at >= 0; at = content.indexOf(text, at + 1)) {
      const end = at + text.length;
      if (taken[at] || taken[end - 1]) continue;
      const joinsBefore = at > 0 && JAPANESE.test(content[at - 1]!) && JAPANESE.test(text[0]!);
      const joinsAfter = end < content.length && JAPANESE.test(content[end]!) && JAPANESE.test(text[text.length - 1]!);
      if (joinsBefore || joinsAfter) continue;
      taken.fill(1, at, end);
      found.push({ at, text });
    }
  }
  if (!found.length) return null;
  found.sort((a, b) => a.at - b.at);
  const out: Segment[] = [];
  let pos = 0;
  for (const { at, text } of found) {
    if (at > pos) out.push(content.slice(pos, at));
    out.push(...registry.get(text)!);
    pos = at + text.length;
  }
  if (pos < content.length) out.push(content.slice(pos));
  return out;
}

/** For tests. */
export function clearReadings(): void {
  registry.clear();
  templates.clear();
  formatted.clear();
  byLength = null;
}

// ---------------------------------------------------------------- DOM

/** Text inside these is left alone (no ruby in form controls, code, SVG, our own output). */
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'TITLE', 'RUBY', 'RT', 'RP', 'NOSCRIPT']);
const HTML_NS = 'http://www.w3.org/1999/xhtml';
const SR_ONLY = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

interface Companion {
  span: HTMLElement;
  /** What Svelte put in the text node (the node itself is empty while the companion shows it). */
  source: string;
}

function allowed(text: Text): boolean {
  for (let el = text.parentNode as Element | null; el && el.nodeType === 1; el = el.parentNode as Element | null) {
    if (el.namespaceURI !== HTML_NS || SKIP_TAGS.has(el.tagName)) return false;
    if (el.hasAttribute('data-furi') || el.hasAttribute('data-no-furi')) return false;
    const editable = el.getAttribute('contenteditable');
    if (editable !== null && editable !== 'false') return false;
  }
  return true;
}

function fillCompanion(span: HTMLElement, segments: readonly Segment[], source: string): void {
  const doc = span.ownerDocument;
  while (span.firstChild) span.removeChild(span.firstChild);
  const visual = doc.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  for (const segment of segments) {
    if (typeof segment === 'string') {
      visual.appendChild(doc.createTextNode(segment));
      continue;
    }
    const ruby = doc.createElement('ruby');
    ruby.appendChild(doc.createTextNode(segment.base));
    const rt = doc.createElement('rt');
    rt.appendChild(doc.createTextNode(segment.reading));
    ruby.appendChild(rt);
    visual.appendChild(ruby);
  }
  const spoken = doc.createElement('span');
  spoken.style.cssText = SR_ONLY;
  spoken.appendChild(doc.createTextNode(source));
  span.appendChild(visual);
  span.appendChild(spoken);
}

/**
 * Shows registered strings under `root` as ruby until the returned function is called, which
 * puts every text back as Svelte rendered it. For a child's screens only (routes/child/+layout).
 * `data-no-furi` on an element keeps its texts plain.
 */
export function startFurigana(root: Node = document.body): () => void {
  const doc = root.ownerDocument ?? (root as Document);
  const shown = new Map<Text, Companion>();

  function show(text: Text): void {
    if (shown.has(text)) return;
    const source = text.data;
    if (!HAS_HAN.test(source) || !text.parentNode || !allowed(text)) return;
    const segments = segmentsFor(source);
    if (!segments) return;
    const span = doc.createElement('span');
    span.setAttribute('data-furi', '');
    fillCompanion(span, segments, source);
    text.parentNode.insertBefore(span, text.nextSibling);
    text.data = '';
    shown.set(text, { span, source });
  }

  /** Svelte wrote a new string into a node that has a companion. */
  function update(text: Text, companion: Companion): void {
    const source = text.data;
    const segments = text.isConnected && allowed(text) ? segmentsFor(source) : null;
    if (!segments) {
      companion.span.remove();
      shown.delete(text);
      return;
    }
    fillCompanion(companion.span, segments, source);
    companion.source = source;
    text.data = '';
  }

  function scan(node: Node): void {
    if (node.nodeType === 3) show(node as Text);
    else if (node.nodeType === 1 || node.nodeType === 9 || node.nodeType === 11) {
      if (node.nodeType === 1 && (node as Element).hasAttribute('data-furi')) return;
      // The list is walked through nextSibling read before `show` adds the companion.
      for (let child = node.firstChild; child; ) {
        const next = child.nextSibling;
        scan(child);
        child = next;
      }
    }
  }

  /** After nodes were removed or moved: companions follow their node or go with it. */
  function sweep(): void {
    for (const [text, companion] of shown) {
      if (!text.isConnected) {
        companion.span.remove();
        text.data = companion.source;
        shown.delete(text);
      } else if (text.nextSibling !== companion.span) {
        text.parentNode!.insertBefore(companion.span, text.nextSibling);
      }
    }
  }

  function handle(records: MutationRecord[]): void {
    const written = new Set<Text>();
    const added: Node[] = [];
    let structure = false;
    for (const record of records) {
      if (record.type === 'characterData') {
        if (record.target.nodeType === 3) written.add(record.target as Text);
      } else if (record.type === 'childList') {
        structure = true;
        for (let i = 0; i < record.addedNodes.length; i++) added.push(record.addedNodes[i]!);
      }
    }
    for (const text of written) {
      const companion = shown.get(text);
      if (companion) update(text, companion);
      else if (text.isConnected) added.push(text);
    }
    if (structure) sweep();
    for (const node of added) if (node.isConnected) scan(node);
  }

  const observer = new MutationObserver((records) => {
    handle(records);
    observer.takeRecords(); // our own writes
  });
  observer.observe(root, { childList: true, characterData: true, subtree: true });
  scan(root);
  observer.takeRecords();

  // A reading registered after its text was rendered (a name registered from an effect).
  let timer: ReturnType<typeof setTimeout> | undefined;
  const rescan = () => {
    timer = undefined;
    handle(observer.takeRecords());
    scan(root);
    observer.takeRecords();
  };
  const previous = onNewEntry;
  onNewEntry = () => {
    timer ??= setTimeout(rescan, 0);
  };

  return () => {
    onNewEntry = previous;
    if (timer !== undefined) clearTimeout(timer);
    // Texts Svelte has just rewritten (language or writing changed) already hold the new string.
    const written = new Set<Node>();
    for (const record of observer.takeRecords()) if (record.type === 'characterData') written.add(record.target);
    observer.disconnect();
    for (const [text, companion] of shown) {
      companion.span.remove();
      if (!written.has(text)) text.data = companion.source;
    }
    shown.clear();
  };
}
