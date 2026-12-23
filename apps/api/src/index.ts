import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { AppBindings, Env } from './env.js';
import { requireAuth } from './lib/auth.js';
import { ApiError } from './lib/http.js';
import { pages } from './pages.js';
import { account, publicAccount } from './routes/account.js';
import { appRelease } from './routes/app.js';
import { files } from './routes/files.js';
import { invites, publicInvites } from './routes/invites.js';
import { notebook } from './routes/notebook.js';
import { passwordReset } from './routes/passwordReset.js';
import { pauses } from './routes/pauses.js';
import { piggy } from './routes/piggy.js';
import { points } from './routes/points.js';
import { reviews } from './routes/reviews.js';
import { shop } from './routes/shop.js';
import { tasks } from './routes/tasks.js';
import { templates } from './routes/templates.js';
import { runCron } from './services/cron.js';

export const app = new Hono<AppBindings>();

// The app runs in a Capacitor WebView (origin https://localhost) and sends a
// bearer token, never cookies, so any origin may call the API. If-None-Match:
// the notebook is fetched with its last revision (304 when unchanged).
app.use('*', cors({ origin: '*', allowHeaders: ['Authorization', 'Content-Type', 'If-None-Match'], exposeHeaders: ['ETag'], maxAge: 86400 }));

app.get('/', (c) => c.json({ name: 'choreapp-api', ok: true }));

// Privacy policy and account deletion info (linked from Google Play and the app).
app.route('/', pages);

// Everything mounted on `authed` requires a session. Public routes are
// registered first so they answer before the auth middleware runs.
const authed = new Hono<AppBindings>().use(requireAuth).route('/', invites).route('/', account).route('/', tasks).route('/', templates).route('/', pauses).route('/', reviews).route('/', points).route('/', piggy).route('/', notebook).route('/', shop).route('/', appRelease);

const v1 = new Hono<AppBindings>()
  .route('/', files)
  .route('/', publicAccount)
  .route('/', passwordReset)
  .route('/', publicInvites)
  .route('/', authed);

app.route('/v1', v1);

app.notFound((c) => c.json({ error: 'not_found' }, 404));

app.onError((err, c) => {
  if (err instanceof ApiError) return c.json({ error: err.code, message: err.message }, err.status);
  console.error(err);
  return c.json({ error: 'server_error' }, 500);
});

export async function scheduled(controller: ScheduledController, env: Env, _ctx: ExecutionContext): Promise<void> {
  await runCron(env, controller.scheduledTime);
}

export default {
  fetch: app.fetch,
  scheduled,
} satisfies ExportedHandler<Env>;
