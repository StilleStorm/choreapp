/**
 * The big button's text: each theme has its own ("BAM!", "Kwak!", ...). In
 * languages where the plain label depends on who says it ("Zrobiłem!" /
 * "Zrobiłam!"), the child picks a form, stored on the phone; the plain label
 * and themes that use it follow that choice.
 */
import { Preferences } from '@capacitor/preferences';
import { intlTag, t, tMaybe } from './i18n.svelte.js';
import { THEME_LIST } from './themes/themes.js';

export type DoneForm = 'm' | 'f';
const KEY = 'done_form';

/** "Zrobiłam!" and "zrobiłam" are the same label. */
function bare(label: string): string {
  return label.toLocaleLowerCase(intlTag()).replace(/[\s!！]+$/u, '');
}

class DoneLabel {
  form = $state<DoneForm>('m');

  /** Whether the language has two forms; when false, hide the form switch. */
  get hasForms(): boolean {
    return t('done_label.m') !== t('done_label.f');
  }

  /** The plain label in the given form (for the form switch's buttons). */
  text(form: DoneForm = this.form): string {
    return t(form === 'f' ? 'done_label.f' : 'done_label.m');
  }

  async load(): Promise<void> {
    const v = (await Preferences.get({ key: KEY })).value;
    if (v === 'm' || v === 'f') this.form = v;
  }

  async set(form: DoneForm): Promise<void> {
    this.form = form;
    await Preferences.set({ key: KEY, value: form });
  }

  for(themeId: string | undefined): string {
    const own = this.text();
    const label = THEME_LIST.some((theme) => theme.id === themeId) ? tMaybe(`theme.${themeId}.done_label`) : undefined;
    // A theme whose text is one of the two plain forms must not contradict the child's choice.
    if (!label || bare(label) === bare(this.text('m')) || bare(label) === bare(this.text('f'))) return own;
    return label;
  }
}

export const doneLabel = new DoneLabel();
