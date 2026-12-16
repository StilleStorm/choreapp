<script lang="ts">
  import type { InviteDto, InviteStatusDto, Role } from '@choreapp/shared';
  import { untrack } from 'svelte';
  import { api } from '../api.js';
  import { Busy } from '../busy.svelte.js';
  import { errorMessage } from '../messages.js';
  import { pending } from '../pending.js';
  import { session } from '../session.svelte.js';
  import BusyDuck from './BusyDuck.svelte';
  import QrCode from './QrCode.svelte';
  import Sheet from './Sheet.svelte';

  let {
    open = $bindable(false),
    role,
    memberId = null,
    memberName = null,
    addDevice = false,
  }: {
    open?: boolean;
    role: Role;
    memberId?: string | null;
    memberName?: string | null;
    /** A child's additional device (the others stay logged in) instead of a move to a new phone. */
    addDevice?: boolean;
  } = $props();

  let invite = $state<InviteDto | null>(null);
  /** When the code expires on this phone's clock (from the server's own time, so a wrong phone clock doesn't matter). */
  let deadline = $state(0);
  let error = $state('');
  let now = $state(Date.now());
  let done = $state(false);
  /** Revoked or replaced elsewhere (e.g. the same adult opened a new code on another phone). */
  let gone = $state(false);

  const kind = $derived(!memberId ? 'join' : role === 'child' ? 'reconnect' : 'reset');
  const title = $derived(
    kind === 'join'
      ? role === 'child'
        ? 'Dodaj dziecko'
        : 'Dodaj rodzica'
      : kind === 'reconnect'
        ? addDevice
          ? `Kolejne urządzenie: ${memberName}`
          : `Nowy telefon: ${memberName}`
        : `Reset hasła: ${memberName}`,
  );
  const remaining = $derived(invite ? Math.max(0, deadline - now) : 0);
  const expired = $derived(!!invite && (gone || remaining === 0));

  const busy = new Busy();
  const create = () => busy.run(doCreate);
  async function doCreate() {
    error = '';
    done = false;
    gone = false;
    invite = null;
    try {
      const dto = await api.post<InviteDto>('/v1/invites', {
        role,
        ...(memberId ? { memberId } : {}),
        ...(memberId && role === 'child' ? { addDevice } : {}),
      });
      now = Date.now();
      deadline = now + (dto.expiresAt - dto.now);
      invite = dto;
    } catch (e) {
      error = errorMessage(e);
    }
  }

  /** A code nobody used is revoked when the sheet closes, so it can't be used later. */
  function revoke(i: InviteDto | null) {
    if (i) void api.del(`/v1/invites/${i.id}`).catch(() => {});
  }

  $effect(() => {
    if (!open) return;
    untrack(() => void create());
    const tick = setInterval(() => (now = Date.now()), 1000);
    // Notice when the other phone has used this very code.
    const poll = setInterval(async () => {
      const i = invite;
      if (!i || done || gone || Date.now() > deadline) return;
      try {
        const { status } = await api.get<InviteStatusDto>(`/v1/invites/${i.id}`);
        if (i !== invite) return;
        if (status === 'used') {
          done = true;
          await session.refresh();
        } else if (status === 'gone') {
          gone = true;
        }
      } catch {
        /* offline: keep showing the code */
      }
    }, 3000);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
      if (!done) revoke(invite);
      invite = null;
    };
  });

  function fmt(ms: number): string {
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
</script>

<Sheet bind:open {title}>
  {#if done}
    <div class="done">
      <div class="tick" aria-hidden="true">✓</div>
      <p><strong>Gotowe!</strong></p>
      <p class="muted">
        {kind === 'join'
          ? 'Nowa osoba dołączyła do rodziny.'
          : kind === 'reconnect'
            ? addDevice
              ? 'Urządzenie jest połączone.'
              : 'Nowy telefon jest połączony.'
            : 'Hasło zostało zmienione.'}
      </p>
      <button class="btn primary block" onclick={() => (open = false)}>Zamknij</button>
    </div>
  {:else if invite}
    <p class="muted small center">
      {#if kind === 'join' && role === 'child'}Na telefonie dziecka otwórz aplikację, wybierz „Mam kod od rodzica” i zeskanuj kod albo wpisz cyfry.{/if}
      {#if kind === 'join' && role === 'parent'}Drugi rodzic wybiera „Drugi rodzic? Mam kod”, a potem ustawia swój e-mail i hasło.{/if}
      {#if kind === 'reconnect' && addDevice}Na kolejnym urządzeniu wybierz „Mam kod od rodzica”. Pozostałe urządzenia zostaną zalogowane, punkty zostają.{/if}
      {#if kind === 'reconnect' && !addDevice}Na nowym telefonie wybierz „Mam kod od rodzica”. Pozostałe urządzenia zostaną wylogowane, punkty zostają.{/if}
      {#if kind === 'reset'}Na swoim telefonie {memberName} wybiera „Mam kod od rodzica” i ustawia nowe hasło.{/if}
    </p>
    <div class:faded={expired}>
      <QrCode value={invite.qr} size={232} />
    </div>
    <div class="code" aria-label="Kod">{invite.code.slice(0, 3)} {invite.code.slice(3)}</div>
    {#if expired}
      <p class="center">{gone ? 'Ten kod został unieważniony.' : 'Kod wygasł.'}</p>
      <button class="btn primary block" onclick={create}>Nowy kod</button>
    {:else}
      <p class="center muted small">Ważny jeszcze {fmt(remaining)} · jednorazowy</p>
    {/if}
  {:else if error}
    <div class="error-box">{error}</div>
    <button class="btn block" onclick={create} use:pending={busy.on}>Spróbuj ponownie</button>
  {:else}
    <BusyDuck />
  {/if}
</Sheet>

<style>
  .code {
    text-align: center;
    font-size: 2.2rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    font-variant-numeric: tabular-nums;
  }
  .faded {
    opacity: 0.25;
  }
  .done {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    text-align: center;
    padding: 12px 0;
  }
  .tick {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: var(--success-soft);
    color: var(--success);
    font-size: 2.4rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
