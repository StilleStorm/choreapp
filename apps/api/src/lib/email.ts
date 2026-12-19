/** Outgoing e-mail (Cloudflare Email Sending). Adults only: children never give an e-mail. */
import { escapeHtml } from '@choreapp/i18n';
import { knownLocale, translator } from './i18n.js';

export const EMAIL_FROM_ADDRESS = 'noreply@stillestormstudio.com';
export const EMAIL_REPLY_TO = 'hello@stillestormstudio.com';

/** The password reset code, e.g. "123456" shown as "123 456", in the adult's language. */
export function passwordResetEmail(to: string, code: string, locale = 'pl'): EmailMessageBuilder {
  const t = translator(locale);
  const shown = `${code.slice(0, 3)} ${code.slice(3)}`;
  const codeLine = t('email_reset.code_line', { code: shown });
  const lines = [t('email_reset.intro'), codeLine, t('email_reset.validity'), t('email_reset.not_you'), t('email_reset.reply_footer')];
  // The code (digits and a space) stands out in the HTML version, wherever the sentence puts it.
  const codeHtml = escapeHtml(codeLine).replace(shown, `<strong style="font-size:1.5em;letter-spacing:0.1em">${shown}</strong>`);
  const html = `<!doctype html><html lang="${knownLocale(locale)}"><body style="font-family:sans-serif;line-height:1.5;color:#222">
<p>${escapeHtml(lines[0]!)}</p>
<p>${codeHtml}</p>
<p>${escapeHtml(lines[2]!)}</p>
<p>${escapeHtml(lines[3]!)}</p>
<p style="color:#666;font-size:0.9em">${escapeHtml(lines[4]!)}</p>
</body></html>`;
  return {
    // The sender shows the app's name in that language.
    from: { email: EMAIL_FROM_ADDRESS, name: t('app.name') },
    to,
    replyTo: EMAIL_REPLY_TO,
    subject: t('email_reset.subject'),
    text: lines.join('\n\n') + '\n',
    html,
  };
}
