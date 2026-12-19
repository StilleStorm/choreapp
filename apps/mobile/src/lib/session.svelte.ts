/** Logged-in member, family and members, shared by every screen. */
import type { FamilyDto, MeDto, MemberDto, SessionDto } from '@choreapp/shared';
import { tick } from 'svelte';
import { goto } from '$app/navigation';
import { Preferences } from '@capacitor/preferences';
import { ApiFailure, api, hasToken, request, setToken, setUnauthorizedHandler } from './api.js';
import { i18n, type JaScript } from './i18n.svelte.js';
import { offline } from './offline.svelte.js';
import { NO_HOMES, activeHome, addHome, removeHome, restoreHomes, switchHome, updateHome, type Home, type Homes } from './homes.js';

const HOMES_KEY = 'homes';
/** Reload /me when the app returns after this long (signed image URLs live 24-48 h). */
const RESUME_REFRESH_MS = 30 * 60_000;
/** Before 1.0.6 the phone kept a single token; still written for the active home. */
const LEGACY_TOKEN_KEY = 'session_token';
/** The adult's homes, kept aside while a child uses the adult's phone. */
const SWAP_KEY = 'swap_parent';

class Session {
  ready = $state(false);
  data = $state<MeDto | null>(null);
  /** Families this phone is logged in to (several only on a child's phone). */
  homes = $state<Homes>(NO_HOMES);
  /**
   * Set while a child without a phone uses this adult's phone: the adult's own
   * homes (their token stays valid, just not active). Getting them back takes
   * the phone's unlock or the adult's password.
   */
  swapParent = $state<Homes | null>(null);
  /** Offset between server and phone clocks, so "today" follows the server. */
  clockSkew = 0;
  /** A home being dropped after a 401, so callers can wait for the fallback. */
  private dropping: Promise<void> = Promise.resolve();
  /** The running check of the other homes, so overlapping calls share it. */
  private checking: Promise<void> | null = null;
  /** When /me last succeeded (phone clock), to refresh signed image URLs after a long pause. */
  private refreshedAt = 0;

  get me(): MemberDto | null {
    return this.data?.me ?? null;
  }
  get family(): FamilyDto | null {
    return this.data?.family ?? null;
  }
  get members(): MemberDto[] {
    return this.data?.members ?? [];
  }
  get children(): MemberDto[] {
    return this.members.filter((m) => m.role === 'child');
  }
  get parents(): MemberDto[] {
    return this.members.filter((m) => m.role === 'parent');
  }
  /** A child is using an adult's phone. */
  get swapped(): boolean {
    return !!this.swapParent;
  }
  get isParent(): boolean {
    return this.me?.role === 'parent';
  }
  /** The adult who registered the family: manages settings, adults and removals. */
  get isAdmin(): boolean {
    return !!this.me && this.family?.adminMemberId === this.me.id;
  }
  get today(): string {
    return this.data?.today ?? new Date().toISOString().slice(0, 10);
  }
  now(): number {
    return Date.now() + this.clockSkew;
  }
  member(id: string): MemberDto | undefined {
    return this.members.find((m) => m.id === id);
  }

  /** Only shown when a child's phone belongs to more than one home. */
  get activeFamilyName(): string | null {
    return this.homes.list.length > 1 ? (this.family?.name ?? null) : null;
  }

  async init(): Promise<void> {
    setUnauthorizedHandler((token) => {
      this.dropping = this.dropping.then(() => this.dropHome(token));
    });
    const [stored, legacy, swap] = await Promise.all([
      Preferences.get({ key: HOMES_KEY }),
      Preferences.get({ key: LEGACY_TOKEN_KEY }),
      Preferences.get({ key: SWAP_KEY }),
    ]);
    const homes = restoreHomes(stored.value, legacy.value);
    const parent = swap.value ? restoreHomes(swap.value, null) : NO_HOMES;
    // The app was closed in the middle of switching back: the adult's homes are already active.
    const swapped = !!parent.active && parent.active !== homes.active;
    this.swapParent = swapped ? parent : null;
    if (swap.value && !swapped) await Preferences.remove({ key: SWAP_KEY });
    // Before the first screen: the saved language; a phone that was signed in before
    // languages existed stays Polish; a new install takes the phone's language.
    // /me below then brings the account's own language.
    await i18n.init(!!homes.active || swapped);
    await this.setHomes(homes);
    if (hasToken()) {
      try {
        await this.refresh();
      } catch (e) {
        // Offline at startup: keep the token, screens show cached/empty state.
        // A 401 drops that home and falls back to another one.
        if (!(e instanceof ApiFailure)) await this.setHomes(NO_HOMES);
        await this.dropping;
      }
    }
    this.ready = true;
    // Homes a parent removed meanwhile disappear without opening Profil.
    void this.checkHomes();
  }

  /**
   * The app came back to the foreground: after a long pause reload /me (names,
   * fresh signed image URLs) and check the other homes. Throttled, so switching
   * apps back and forth costs nothing.
   */
  async resume(): Promise<void> {
    if (!this.homes.active || Date.now() - this.refreshedAt < RESUME_REFRESH_MS) return;
    try {
      await this.refresh();
    } catch {
      /* offline or dropped (handled by the 401 handler) */
    }
    await this.checkHomes();
  }

  private async setHomes(h: Homes): Promise<void> {
    this.homes = h;
    setToken(h.active);
    await Promise.all([
      Preferences.set({ key: HOMES_KEY, value: JSON.stringify(h) }),
      h.active ? Preferences.set({ key: LEGACY_TOKEN_KEY, value: h.active }) : Preferences.remove({ key: LEGACY_TOKEN_KEY }),
    ]);
  }

  async refresh(): Promise<void> {
    const token = this.homes.active;
    const data = await api.get<MeDto>('/v1/me');
    if (token !== this.homes.active) return; // switched meanwhile
    // The language follows the account; switched first, so its data never shows in the previous one.
    await i18n.follow(data.me);
    if (token !== this.homes.active) return;
    this.clockSkew = data.now - Date.now();
    this.refreshedAt = Date.now();
    this.data = data;
    const home = activeHome(this.homes);
    if (token && home && (home.familyName !== data.family.name || home.memberName !== data.me.name || !home.familyId)) {
      await this.setHomes(updateHome(this.homes, token, detailsOf(data)));
    }
    void this.saveJaScript();
  }

  /**
   * A Japanese child chose how to read (kana, kanji with readings, kanji): the screen changes at
   * once, the account is told, so the choice follows the child to another phone and the server
   * writes notifications to match. Offline: sent with the next /me.
   */
  async setJaScript(script: JaScript): Promise<void> {
    await i18n.setScript(script);
    await this.saveJaScript();
  }

  /** Saves on the child's account a writing chosen on this phone that the account does not have yet. */
  private async saveJaScript(): Promise<void> {
    const me = this.me;
    const token = this.homes.active;
    const script = me?.role === 'child' ? i18n.scriptToUpload(me.id) : null;
    if (!me || !script) return;
    try {
      await api.patch<MemberDto>('/v1/me', { jaScript: script });
      await i18n.scriptUploaded(me.id, script);
      if (this.data?.me.id === me.id && token === this.homes.active) this.data = { ...this.data, me: { ...this.data.me, jaScript: script } };
    } catch {
      /* offline: stays marked, the next /me sends it */
    }
  }

  /**
   * The logged-in member's own language: saved on the account, then the screen
   * switches. Names that come translated from the server (shop, albums, packs,
   * the piggy goal) are in the old language until loaded again: the calling
   * screen reloads its own, other screens load when they open.
   */
  async setLanguage(code: string): Promise<void> {
    const token = this.homes.active;
    const me = await api.patch<MemberDto>('/v1/me', { locale: code });
    if (token !== this.homes.active) return;
    await i18n.follow(me);
    if (this.data && token === this.homes.active) this.data = { ...this.data, me: { ...this.data.me, locale: me.locale } };
    try {
      await this.refresh();
    } catch {
      /* offline right after saving: /me comes with the next refresh */
    }
  }

  /** An adult sets a child's language (the screen stays in the adult's). */
  async setMemberLanguage(memberId: string, code: string): Promise<void> {
    await api.patch<MemberDto>(`/v1/members/${memberId}`, { locale: code });
    await this.refresh();
  }

  /**
   * Logged in or joined. A child joining another family adds a home to the
   * phone; everything else (adults, a phone that had an adult) replaces it.
   */
  async signIn(s: SessionDto): Promise<void> {
    const home: Home = { token: s.token, ...detailsOf(s) };
    const keep = s.me.role === 'child' && this.me?.role !== 'parent';
    const replaced = keep ? this.homes.list.find((h) => h.familyId === s.family.id && h.token !== s.token) : undefined;
    await this.setHomes(addHome(keep ? this.homes : NO_HOMES, home));
    await this.refresh();
    // A second profile in the same family: the old one's session is not needed.
    if (replaced) void logoutToken(replaced.token);
  }

  /**
   * An adult hands the phone to a child of their family who has no phone. The
   * adult's homes are saved first, so nothing is lost if the app is closed midway.
   */
  async swapToChild(childId: string): Promise<void> {
    if (!this.isParent || this.swapped) return;
    const s = await api.post<SessionDto>(`/v1/members/${childId}/session`);
    let data: MeDto;
    try {
      data = await request<MeDto>('GET', '/v1/me', { token: s.token });
    } catch (e) {
      void logoutToken(s.token);
      throw e;
    }
    const parent = this.homes;
    await Preferences.set({ key: SWAP_KEY, value: JSON.stringify(parent) });
    await i18n.follow(data.me);
    // Switched together, so no screen ever sees an adult in child mode or the other way round.
    this.swapParent = parent;
    this.data = data;
    this.clockSkew = data.now - Date.now();
    this.refreshedAt = Date.now();
    const saving = this.setHomes(addHome(NO_HOMES, { token: s.token, ...detailsOf(s) }));
    void goto('/child', { replace: true });
    await saving;
    void this.saveJaScript();
  }

  /**
   * Gives the phone back to the adult. Call only after the phone's unlock or the
   * adult's password succeeded. The child's session on this phone is logged out.
   */
  async returnToParent(): Promise<void> {
    const parent = this.swapParent;
    if (!parent?.active) return;
    // Online check first, so the adult never lands on an empty screen; throws when offline.
    let data: MeDto;
    try {
      data = await request<MeDto>('GET', '/v1/me', { token: parent.active });
    } catch (e) {
      // The adult was logged out meanwhile (password changed on another phone): log in again.
      if (e instanceof ApiFailure && e.status === 401) return this.endSwapLoggedOut();
      throw e;
    }
    await offline.flush(); // queued taps belong to the child
    const childTokens = this.homes.list.map((h) => h.token);
    await i18n.follow(data.me);
    this.swapParent = null;
    this.data = data;
    this.clockSkew = data.now - Date.now();
    this.refreshedAt = Date.now();
    const saving = this.setHomes(parent);
    // The child screens react to the adult first (their guard goes to /parent, i.e. Dziś);
    // navigating after that lands the adult back in Settings, where they started.
    await tick();
    void goto('/parent/settings', { replace: true });
    await saving;
    await Preferences.remove({ key: SWAP_KEY });
    for (const t of childTokens) void logoutToken(t);
  }

  /** Checks the adult's app password (phones without a screen lock). Throws `wrong_password`. */
  async verifyParentPassword(currentPassword: string): Promise<void> {
    const token = this.swapParent?.active;
    if (!token) return;
    try {
      await request('POST', '/v1/auth/verify-password', { token, json: { currentPassword } });
    } catch (e) {
      // The adult's session ended meanwhile (password changed on another phone): log in again.
      if (e instanceof ApiFailure && e.status === 401) await this.endSwapLoggedOut();
      throw e;
    }
  }

  private async endSwapLoggedOut(): Promise<void> {
    const childTokens = this.homes.list.map((h) => h.token);
    this.swapParent = null;
    await Preferences.remove({ key: SWAP_KEY });
    for (const t of childTokens) void logoutToken(t);
    await this.setHomes(NO_HOMES);
    this.data = null;
    await goto('/welcome', { replace: true });
  }

  /** Shows another home on a child's phone. */
  async switchTo(token: string): Promise<void> {
    if (token === this.homes.active) return;
    await offline.flush(); // queued taps belong to the current home
    const before = this.homes.active;
    await this.setHomes(switchHome(this.homes, token));
    try {
      await this.refresh();
    } catch (e) {
      if (e instanceof ApiFailure && e.status === 401) {
        // That home is gone: it was dropped and the app moved to another one.
        await this.dropping;
      } else if (before) {
        // Offline: stay in the current home.
        await this.setHomes(switchHome(this.homes, before));
      }
      throw e;
    }
  }

  /** "Usuń ten dom z telefonu": logs out that home's session and forgets it. */
  async leaveHome(token: string): Promise<void> {
    await this.dropHome(token);
    void logoutToken(token);
  }

  /** Forgets a home (removed by a parent, or left); falls back to another one. */
  private async dropHome(token: string): Promise<void> {
    if (!this.homes.list.some((h) => h.token === token)) return;
    const wasActive = token === this.homes.active;
    await this.setHomes(removeHome(this.homes, token));
    if (!wasActive) return;
    if (!this.homes.active) {
      // On an adult's phone used by a child, welcome offers only the way back to the adult.
      this.data = null;
      await goto('/welcome', { replace: true });
      return;
    }
    try {
      await this.refresh();
    } catch {
      /* offline: screens show empty state until the next refresh */
    }
    await goto(this.home(), { replace: true });
  }

  /**
   * Checks the other homes (names, removed by a parent): one /me per other home.
   * Only saves when something changed, so it never wakes up readers of `homes`
   * for nothing (an $effect reading `homes` must still not call it: use onMount).
   */
  checkHomes(): Promise<void> {
    this.checking ??= this.checkOtherHomes().finally(() => (this.checking = null));
    return this.checking;
  }

  private async checkOtherHomes(): Promise<void> {
    const others = this.homes.list.filter((h) => h.token !== this.homes.active);
    for (const h of others) {
      try {
        const data = await request<MeDto>('GET', '/v1/me', { token: h.token });
        const next = updateHome(this.homes, h.token, detailsOf(data));
        if (next !== this.homes) await this.setHomes(next);
      } catch {
        /* 401 dropped it; offline keeps it */
      }
    }
  }

  async signOut(callServer = true): Promise<void> {
    if (callServer) {
      try {
        await api.post('/v1/auth/logout');
      } catch {
        /* already invalid or offline */
      }
    }
    await this.setHomes(NO_HOMES);
    this.data = null;
    await goto('/welcome', { replace: true });
  }

  /** Where the logged-in member belongs. */
  home(): string {
    if (!this.me) return '/welcome';
    return this.me.role === 'parent' ? '/parent' : '/child';
  }
}

function detailsOf(s: { me: MemberDto; family: FamilyDto }): Omit<Home, 'token'> {
  return { familyId: s.family.id, familyName: s.family.name, memberId: s.me.id, memberName: s.me.name };
}

async function logoutToken(token: string): Promise<void> {
  try {
    await request('POST', '/v1/auth/logout', { token, json: {} });
  } catch {
    /* already invalid or offline */
  }
}

export const session = new Session();
