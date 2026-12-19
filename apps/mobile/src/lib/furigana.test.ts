import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { align, alignDetailed, clearReadings, registerEntry, registerReading, registerSegments, segmentsFor, setCounterReader, startFurigana, type Segment } from './furigana.js';
import { i18n, t } from './i18n.svelte.js';

const flat = (segments: Segment[]): string => segments.map((s) => (typeof s === 'string' ? s : `[${s.base}|${s.reading}]`)).join('');
const pair = (text: string, kana: string): string => flat(align(text, kana));

describe('align', () => {
  it('okurigana', () => {
    expect(pair('食べる', 'たべる')).toBe('[食|た]べる');
    expect(pair('読み取るか、入れてね', 'よみとるか、 いれてね')).toBe('[読|よ]み[取|と]るか、[入|い]れてね');
    expect(pair('話し合い', 'はなしあい')).toBe('[話|はな]し[合|あ]い');
  });

  it('a reading that ends like the kana after it (backtracking)', () => {
    expect(pair('母はね', 'はははね')).toBe('[母|はは]はね');
    expect(pair('言い', 'いい')).toBe('[言|い]い');
  });

  it('a run of kanji gets one reading', () => {
    expect(pair('たてが連続記録を守ったよ！', 'たてが れんぞく きろくを まもったよ！')).toBe('たてが[連続記録|れんぞくきろく]を[守|まも]ったよ！');
    expect(pair('今日のミッションはないよ', 'きょうの ミッションは ないよ')).toBe('[今日|きょう]のミッションはないよ');
  });

  it('kanji next to katakana, and katakana written as hiragana in the twin', () => {
    expect(pair('貯金ボーナス', 'ちょきんボーナス')).toBe('[貯金|ちょきん]ボーナス');
    expect(pair('ゴミ出し', 'ごみだし')).toBe('ゴミ[出|だ]し');
  });

  it('々', () => {
    expect(pair('人々の日々', 'ひとびとの ひび')).toBe('[人々|ひとびと]の[日々|ひび]');
  });

  it('digits, Latin, punctuation, full and half width', () => {
    expect(pair('QRコードを読み取るか、6けたの数字', 'QRコードを よみとるか、 6けたの すうじ')).toBe('QRコードを[読|よ]み[取|と]るか、6けたの[数字|すうじ]');
    expect(pair('やったね！　20ポイント', 'やったね！ 20ポイント')).toBe('やったね！　20ポイント');
    expect(pair('見て！（今）', 'みて!(いま)')).toBe('[見|み]て！（[今|いま]）');
  });

  it('a kanji the kana spelling keeps (counters after a number) gets no reading', () => {
    expect(pair('{count}日連続', '{count}日 れんぞく')).toBe('{count}日[連続|れんぞく]');
    expect(pair('15分まってから', '15分 まってから')).toBe('15分まってから');
  });

  it('placeholders pair with themselves', () => {
    expect(pair('{name}の新しいミッション', '{name}の あたらしい ミッション')).toBe('{name}の[新|あたら]しいミッション');
  });

  it('spellings that are not the same sentence: the text, unannotated', () => {
    expect(align('今日は休み', 'あしたも やすみ')).toEqual(['今日は休み']);
    expect(align('今日のミッション', 'きょうの ミッションだよ')).toEqual(['今日のミッション']);
    expect(align('{name}の本', '{child}の ほん')).toEqual(['{name}の本']);
    expect(alignDetailed('今日', '').segments).toBeNull();
    expect(alignDetailed('3日目', 'みっかめ').segments).toBeNull(); // a digit is never part of a reading
  });

  it('never throws on odd input', () => {
    expect(align('', '')).toEqual(['']);
    expect(align('漢'.repeat(300), 'か'.repeat(299))).toEqual(['漢'.repeat(300)]);
  });

  it('every pair of the real dictionaries aligns', () => {
    for (const set of ['app', 'catalog']) {
      const read = (name: string) => JSON.parse(readFileSync(new URL(`../../../../packages/i18n/generated/${set}/${name}.json`, import.meta.url), 'utf8'));
      const text = read('ja');
      const kana = read('ja-kana');
      const failed: string[] = [];
      for (const key of Object.keys(kana)) {
        const forms = typeof kana[key] === 'string' ? [[text[key], kana[key]]] : Object.keys(kana[key]).map((f) => [text[key]?.[f], kana[key][f]]);
        for (const [a, b] of forms) {
          const result = typeof a === 'string' ? alignDetailed(a, b) : undefined;
          if (!result?.segments || result.ambiguous) failed.push(key);
        }
      }
      expect(failed, set).toEqual([]);
    }
  });
});

describe('registry', () => {
  beforeEach(clearReadings);

  it('variables are filled after the pairing: user content is never annotated', () => {
    registerEntry('漢字太郎の新しいミッション', '{name}の新しいミッション', '{name}の あたらしい ミッション', { name: '漢字太郎' });
    expect(flat(segmentsFor('漢字太郎の新しいミッション')!)).toBe('漢字太郎の[新|あたら]しいミッション');
  });

  it('plural entries: the form for the count', () => {
    registerEntry('3日連続', { other: '{count}日連続' }, { other: '{count}日 れんぞく' }, { count: 3 });
    expect(flat(segmentsFor('3日連続')!)).toBe('3日[連続|れんぞく]');
  });

  it('nothing registered when the spellings do not pair, or the shown text is not this entry', () => {
    registerEntry('今日は休み', '今日は休み', 'あしたも やすみ');
    registerEntry('Today', '今日', 'きょう');
    expect(segmentsFor('今日は休み')).toBeNull();
    expect(segmentsFor('Today')).toBeNull();
  });

  it('several texts in one node; a short text is not found inside a longer word', () => {
    registerReading('今日', 'きょう');
    registerReading('森', 'もり');
    expect(flat(segmentsFor(' 今日 · 山田')!)).toBe(' [今日|きょう] · 山田');
    expect(flat(segmentsFor('今日：3')!)).toBe('[今日|きょう]：3');
    expect(segmentsFor('今日子のへや')).toBeNull();
    expect(segmentsFor('森 · 3')).toBeNull(); // one character: only as the whole text
    expect(flat(segmentsFor(' 森 ')!)).toBe(' [森|もり] ');
  });

  it('texts with markup register the pieces between the tags', () => {
    registerEntry('今の<b>1.0 &amp; 2</b>で、<strong>+5ポイントの力</strong>！', '今の<b>{v}</b>で、<strong>+{bonus}ポイントの力</strong>！', 'いまの <b>{v}</b>で、 <strong>+{bonus}ポイントの ちから</strong>！', { v: '1.0 &amp; 2', bonus: 5 });
    expect(flat(segmentsFor('今の')!)).toBe('[今|いま]の');
    expect(flat(segmentsFor('+5ポイントの力')!)).toBe('+5ポイントの[力|ちから]');
  });

  it('the shop cost line and the piggy line: bold part without kanji, the rest with readings', () => {
    registerEntry('<strong>30ポイント</strong>必要・いまは505ポイント', '<strong>{cost}ポイント</strong>必要・いまは{balance}ポイント', '<strong>{cost}ポイント</strong> ひつよう・いまは {balance}ポイント', { cost: 30, balance: 505 }); // prettier-ignore
    expect(flat(segmentsFor('必要・いまは505ポイント')!)).toBe('[必要|ひつよう]・いまは505ポイント');
    expect(segmentsFor('30ポイント')).toBeNull();
    registerEntry('中身：<strong>0ポイント</strong>', '中身：<strong>{points}ポイント</strong>', 'なかみ：<strong>{points}ポイント</strong>', { points: 0 });
    expect(flat(segmentsFor('中身：')!)).toBe('[中身|なかみ]：');
  });

  it('kanji inside the bold part, kanji on both sides of a tag, and the same texts without markup', () => {
    registerEntry('今日は<strong>3回</strong>目', '今日は<strong>{n}回</strong>目', 'きょうは <strong>{n}かい</strong>め', { n: 3 });
    expect(flat(segmentsFor('今日は')!)).toBe('[今日|きょう]は');
    expect(flat(segmentsFor('3回')!)).toBe('3[回|かい]');
    expect(flat(segmentsFor('目')!)).toBe('[目|め]');
    // Before the texts carried their own <strong>: one text node, the whole sentence.
    registerEntry('30ポイント必要・いまは505ポイント', '{cost}ポイント必要・いまは{balance}ポイント', '{cost}ポイント ひつよう・いまは {balance}ポイント', { cost: 30, balance: 505 });
    expect(flat(segmentsFor('30ポイント必要・いまは505ポイント')!)).toBe('30ポイント[必要|ひつよう]・いまは505ポイント');
  });

  it('a variable that was escaped for markup does not break the pairing', () => {
    registerEntry('<strong>A &amp; B</strong>の本', '<strong>{name}</strong>の本', '<strong>{name}</strong>の ほん', { name: 'A &amp; B' });
    expect(flat(segmentsFor('の本')!)).toBe('の[本|ほん]');
  });

  it('a counter the kana spelling keeps in kanji after a number variable is read with the number', () => {
    setCounterReader({
      kanji: new Set(['日']),
      read: (n, kanji) => (n === 7 ? [{ base: `7${kanji}`, reading: 'なのか' }] : [String(n), { base: kanji, reading: 'にち' }]),
    });
    try {
      registerEntry('次のたてまで：3／7日', '次のたてまで：{progress}／{every}日', 'つぎの たてまで：{progress}／{every}日', { progress: 3, every: 7 });
      expect(flat(segmentsFor('次のたてまで：3／7日')!)).toBe('[次|つぎ]のたてまで：3／[7日|なのか]');
      // A text with nothing but the counter (it is its own kana twin).
      registerEntry('11日', { other: '{count}日' }, { other: '{count}日' }, { count: 11 });
      expect(flat(segmentsFor('11日')!)).toBe('11[日|にち]');
      // Not a whole number, or not from a variable: untouched.
      registerEntry('あと1,000日', 'あと{count}日', 'あと{count}日', { count: '1,000' });
      expect(segmentsFor('あと1,000日')).toBeNull();
      registerEntry('3日目', '{title}', '{title}', { title: '3日目' });
      expect(segmentsFor('3日目')).toBeNull();
    } finally {
      setCounterReader(null);
    }
  });

  it('a formatted value (a date from lib/format.ts) brings its readings into the sentence', () => {
    registerSegments('12月7日', ['12', { base: '月', reading: 'がつ' }, { base: '7日', reading: 'なのか' }]);
    expect(flat(segmentsFor('12月7日')!)).toBe('12[月|がつ][7日|なのか]');
    registerEntry('12月7日までだったよ', '{day}までだったよ', '{day}までだったよ', { day: '12月7日' }); // no kanji of its own
    expect(flat(segmentsFor('12月7日までだったよ')!)).toBe('12[月|がつ][7日|なのか]までだったよ');
    registerEntry('12月7日は休み', '{day}は休み', '{day}は やすみ', { day: '12月7日' });
    expect(flat(segmentsFor('12月7日は休み')!)).toBe('12[月|がつ][7日|なのか]は[休|やす]み');
    // Segments that are not this string are refused.
    registerSegments('昨日', [{ base: '今日', reading: 'きょう' }]);
    expect(segmentsFor('昨日')).toBeNull();
  });

  it('longest registered text wins', () => {
    registerReading('今日', 'きょう');
    registerReading('今日の天気', 'こんにちの てんき');
    expect(flat(segmentsFor('今日の天気 (1)')!)).toBe('[今日|こんにち]の[天気|てんき] (1)');
  });
});

// ---- a DOM just big enough for the layer: nodes, mutation records, no layout ----

type Rec = { type: 'childList' | 'characterData'; target: FNode; addedNodes: FNode[]; removedNodes: FNode[] };
let queue: Rec[] = [];
let callback: ((records: Rec[]) => void) | null = null;

class FNode {
  nodeType = 0;
  parentNode: FElement | null = null;
  ownerDocument!: FDoc;
  get nextSibling(): FNode | null {
    const list = this.parentNode?.childNodes;
    return list ? (list[list.indexOf(this) + 1] ?? null) : null;
  }
  get firstChild(): FNode | null {
    return null;
  }
  get isConnected(): boolean {
    let n: FNode | null = this;
    while (n && n !== this.ownerDocument.body) n = n.parentNode;
    return !!n;
  }
  remove(): void {
    this.parentNode?.removeChild(this);
  }
  after(node: FNode): void {
    this.parentNode!.insertBefore(node, this.nextSibling);
  }
  before(node: FNode): void {
    this.parentNode!.insertBefore(node, this);
  }
}
class FText extends FNode {
  override nodeType = 3;
  #data: string;
  constructor(data: string) {
    super();
    this.#data = data;
  }
  get data(): string {
    return this.#data;
  }
  set data(value: string) {
    this.#data = value;
    if (this.isConnected) queue.push({ type: 'characterData', target: this, addedNodes: [], removedNodes: [] });
  }
}
class FElement extends FNode {
  override nodeType = 1;
  namespaceURI = 'http://www.w3.org/1999/xhtml';
  childNodes: FNode[] = [];
  attrs = new Map<string, string>();
  style = { cssText: '' };
  constructor(public tagName: string) {
    super();
  }
  override get firstChild(): FNode | null {
    return this.childNodes[0] ?? null;
  }
  hasAttribute(name: string): boolean {
    return this.attrs.has(name);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }
  removeChild(node: FNode): FNode {
    const connected = this.isConnected;
    this.childNodes.splice(this.childNodes.indexOf(node), 1);
    node.parentNode = null;
    if (connected) queue.push({ type: 'childList', target: this, addedNodes: [], removedNodes: [node] });
    return node;
  }
  insertBefore(node: FNode, ref: FNode | null): FNode {
    node.remove();
    this.childNodes.splice(ref ? this.childNodes.indexOf(ref) : this.childNodes.length, 0, node);
    node.parentNode = this;
    if (this.isConnected) queue.push({ type: 'childList', target: this, addedNodes: [node], removedNodes: [] });
    return node;
  }
  appendChild(node: FNode): FNode {
    return this.insertBefore(node, null);
  }
  set textContent(value: string) {
    while (this.childNodes.length) this.removeChild(this.childNodes[0]!);
    if (value) this.appendChild(this.ownerDocument.createTextNode(value));
  }
}
class FDoc {
  nodeType = 9;
  body: FElement;
  constructor() {
    this.body = this.createElement('body');
  }
  createElement(tag: string): FElement {
    const el = new FElement(tag.toUpperCase());
    el.ownerDocument = this;
    return el;
  }
  createTextNode(data: string): FText {
    const text = new FText(data);
    text.ownerDocument = this;
    return text;
  }
}
class FObserver {
  constructor(cb: (records: Rec[]) => void) {
    callback = cb;
  }
  observe(): void {}
  disconnect(): void {
    callback = null;
  }
  takeRecords(): Rec[] {
    return queue.splice(0);
  }
}
/** What the browser does at the end of the task that changed the DOM. */
const deliver = (): void => {
  const records = queue.splice(0);
  if (records.length) callback?.(records);
};

/** What is seen (ruby as [base|reading]) and what a screen reader gets. */
function seen(node: FNode, spoken = false): string {
  if (node instanceof FText) return node.data;
  const el = node as FElement;
  if (spoken ? el.attrs.get('aria-hidden') === 'true' : el.style.cssText) return '';
  if (el.tagName === 'RUBY' && !spoken) return `[${seen(el.childNodes[0]!)}|${seen(el.childNodes[1]!)}]`;
  return el.childNodes.map((c) => seen(c, spoken)).join('');
}
const companions = (el: FElement): number => el.childNodes.reduce((n, c) => n + (c instanceof FElement ? (c.attrs.has('data-furi') ? 1 : 0) + companions(c) : 0), 0);

describe('DOM layer', () => {
  let doc: FDoc;
  let stop: () => void;
  const el = (tag: string, ...children: (FNode | string)[]): FElement => {
    const e = doc.createElement(tag);
    for (const c of children) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    return e;
  };
  const start = (): void => {
    stop = startFurigana(doc.body as unknown as Node);
  };

  beforeAll(() => {
    (globalThis as { MutationObserver?: unknown }).MutationObserver = FObserver;
  });
  afterAll(() => {
    delete (globalThis as { MutationObserver?: unknown }).MutationObserver;
  });
  beforeEach(() => {
    clearReadings();
    queue = [];
    doc = new FDoc();
    registerReading('今日', 'きょう');
    registerReading('新しいシール', 'あたらしい シール');
    registerReading('森の友だち', 'もりの ともだち');
  });
  afterEach(() => stop?.());

  it('texts already on screen and texts added later', () => {
    const p = doc.body.appendChild(el('p', '今日')) as FElement;
    start();
    expect(seen(p)).toBe('[今日|きょう]');
    expect(seen(p, true)).toBe('今日');
    const h = doc.body.appendChild(el('h2', el('i'), ' 新しいシール')) as FElement;
    deliver();
    expect(seen(h)).toBe(' [新|あたら]しいシール');
    expect(seen(h, true)).toBe(' 新しいシール');
    expect(queue).toEqual([]); // its own writes are not left for the next delivery
  });

  it('several texts in one node', () => {
    const p = doc.body.appendChild(el('p', '今日 · 山田 · 新しいシール')) as FElement;
    start();
    expect(seen(p)).toBe('[今日|きょう] · 山田 · [新|あたら]しいシール');
    expect(seen(p, true)).toBe('今日 · 山田 · 新しいシール');
  });

  it('unregistered text, form controls, SVG, opt-out and editable text stay as they are', () => {
    const svg = el('text', '今日');
    svg.namespaceURI = 'http://www.w3.org/2000/svg';
    const editable = el('div', '今日');
    editable.setAttribute('contenteditable', '');
    const off = el('div', el('b', '今日'));
    off.setAttribute('data-no-furi', '');
    doc.body.appendChild(el('div', el('p', '山田の今日子'), el('textarea', '今日'), el('option', '今日'), svg, editable, off));
    start();
    expect(companions(doc.body)).toBe(0);
    expect(seen(doc.body)).toBe('山田の今日子今日今日今日今日今日');
  });

  it('Svelte writes a new value into its node', () => {
    const text = doc.createTextNode('今日');
    const p = doc.body.appendChild(el('p', text)) as FElement;
    start();
    text.data = '新しいシール';
    deliver();
    expect(seen(p)).toBe('[新|あたら]しいシール');
    expect(companions(p)).toBe(1);
    text.data = 'Ala'; // nothing registered: plain, companion gone
    deliver();
    expect(seen(p)).toBe('Ala');
    expect(companions(p)).toBe(0);
    text.data = '今日'; // and back
    deliver();
    expect(seen(p)).toBe('[今日|きょう]');
    text.data = '';
    deliver();
    expect(seen(p)).toBe('');
    expect(companions(p)).toBe(0);
  });

  it('a block that ends with the text node is removed: no companion left behind', () => {
    const text = doc.createTextNode('今日');
    const p = doc.body.appendChild(el('p', el('i'), text, el('b', 'x'))) as FElement;
    start();
    expect(companions(p)).toBe(1);
    text.remove(); // Svelte removes its node only
    deliver();
    expect(companions(p)).toBe(0);
    expect(seen(p)).toBe('x');
    expect(text.data).toBe('今日'); // parked nodes hold their text again
    p.insertBefore(text, p.firstChild); // and may come back
    deliver();
    expect(seen(p)).toBe('[今日|きょう]x');
  });

  it('a subtree is removed, or cleared through textContent', () => {
    const inner = el('p', '今日');
    const box = doc.body.appendChild(el('div', inner, el('p', '森の友だち'))) as FElement;
    start();
    inner.remove();
    deliver();
    expect(seen(box)).toBe('[森|もり]の[友|とも]だち');
    box.textContent = '';
    deliver();
    expect(seen(box)).toBe('');
    box.textContent = '今日';
    deliver();
    expect(seen(box)).toBe('[今日|きょう]');
    expect(companions(box)).toBe(1);
  });

  it('keyed each: text-only items change places', () => {
    const a = doc.createTextNode('今日');
    const b = doc.createTextNode('森の友だち');
    const p = doc.body.appendChild(el('p', a, b)) as FElement;
    start();
    expect(seen(p)).toBe('[今日|きょう][森|もり]の[友|とも]だち');
    a.before(b); // Svelte moves the node; its companion stays behind until the sweep
    deliver();
    expect(seen(p)).toBe('[森|もり]の[友|とも]だち[今日|きょう]');
    expect(p.childNodes.map((n) => (n instanceof FText ? 'T' : 'S')).join('')).toBe('TSTS');
  });

  it('stopping (writing or language changed) puts the plain texts back', () => {
    const kept = doc.createTextNode('今日');
    const rewritten = doc.createTextNode('森の友だち');
    doc.body.appendChild(el('p', kept, el('br'), rewritten));
    start();
    rewritten.data = 'もりの ともだち'; // Svelte re-rendered this one for the new writing before the layer stops
    stop();
    expect(kept.data).toBe('今日');
    expect(rewritten.data).toBe('もりの ともだち');
    expect(companions(doc.body)).toBe(0);
    expect(seen(doc.body)).toBe('今日もりの ともだち');
    doc.body.appendChild(el('p', '今日'));
    deliver();
    expect(companions(doc.body)).toBe(0); // stopped means stopped
  });
});

describe('i18n lookups register readings in furigana mode only', () => {
  afterAll(async () => {
    await i18n.setScript('kanji', false);
    await i18n.use('pl', false);
  });

  it('child texts, with variables; nothing for an adult', async () => {
    clearReadings();
    await i18n.use('ja', false);
    await i18n.setScript('kanji', false);
    expect(segmentsFor(t('child_layout.tab_today'))).toBeNull();
    await i18n.setScript('furigana', false);
    expect(t('child_layout.tab_today')).toBe('今日'); // the string itself stays plain kanji
    expect(flat(segmentsFor('今日')!)).toBe('[今日|きょう]');
    expect(flat(segmentsFor(t('fmt.streak_hint', { count: 2 }))!)).toContain('[連続記録|れんぞくきろく]');
    clearReadings();
    i18n.setAudience('adult');
    expect(segmentsFor(t('child_layout.tab_today'))).toBeNull();
    i18n.setAudience('child');
  });
});
