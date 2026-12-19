<script lang="ts">
  import BackHeader from '#lib/components/BackHeader.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { PRIVACY_URL } from '#lib/api.js';
  import { i18n, t } from '#lib/i18n.svelte.js';
  import { appVersion } from '#lib/native.js';
  import { session } from '#lib/session.svelte.js';
  import { showSupport, supportLabel, supportUrl } from '#lib/support.js';

  /** The studio's website has these language versions (app language → its path); the rest get English. */
  const WEBSITE_PATHS: Record<string, string> = { pl: 'pl', en: 'en', es: 'es', nb: 'no', sv: 'sv', da: 'dk' };
  const website = $derived(`https://stillestormstudio.com/${WEBSITE_PATHS[i18n.locale] ?? 'en'}`);
  const EMAIL = 'hello@stillestormstudio.com';
  const STUDIO = 'Stille Storm Studio';

  /** A sentence with a link in place of its variable: the text before and after it. */
  const SLOT = '\u0000';
  const madeBy = $derived(t('about.made_by', { studio: SLOT }).split(SLOT));
  const contact = $derived(t('about.contact', { email: SLOT }).split(SLOT));
  const support = $derived(t('about.support_prompt', { support_link: SLOT }).split(SLOT));

  let version = $state('');
  $effect(() => {
    appVersion()
      .then((v) => (version = v.name))
      .catch(() => (version = ''));
  });
</script>

<main class="screen no-tabs">
  <BackHeader title={t('about.title')} back={session.isParent ? '/parent/settings' : '/child/profile'} />

  <section class="card about">
    <h2>{t('app.name')}</h2>
    {#if version}<span class="muted small">{t('about.version', { version })}</span>{/if}
    {#if session.isParent}
      <p>{madeBy[0]}<a href={website} target="_blank" rel="noopener">{STUDIO}</a>{madeBy[1]}</p>
      <p>{contact[0]}<a href="mailto:{EMAIL}">{EMAIL}</a>{contact[1]}</p>
      {#if showSupport}
        <p>{support[0]}<a href={supportUrl()} target="_blank" rel="noopener">{supportLabel()}</a>{support[1]}</p>
      {/if}
    {:else}
      <p>{t('about.made_by', { studio: STUDIO })}</p>
    {/if}
    <p class="muted small">{t('about.privacy_note')}</p>
  </section>

  <div class="list">
    <a class="row" href="/licenses">
      <Icon name="info" />
      <span class="grow title">{t('about.licenses_row')}</span>
      <Icon name="chevron" size={20} />
    </a>
    {#if session.isParent}
      <!-- Children never get links out of the app (Families policy). -->
      <a class="row" href={PRIVACY_URL} target="_blank" rel="noopener">
        <Icon name="info" />
        <span class="grow title">{t('about.privacy_row')}</span>
        <Icon name="chevron" size={20} />
      </a>
    {/if}
  </div>
</main>

<style>
  .about {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .about p {
    margin: 0;
  }
  .about a {
    word-break: break-all;
  }
  a.row {
    color: inherit;
    text-decoration: none;
  }
</style>
