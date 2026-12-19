export interface Env {
  DB: D1Database;
  FILES: R2Bucket;
  /** Cloudflare Email Sending: password reset codes for adults. */
  EMAIL: SendEmail;
  /** HMAC key for signed file URLs. */
  FILE_SIGNING_KEY: string;
  /** Firebase service account JSON (one line). Push is disabled when unset. */
  FCM_SERVICE_ACCOUNT?: string;
}

export interface AuthInfo {
  memberId: string;
  familyId: string;
  role: 'parent' | 'child';
  /** The member's language, for labels in responses. */
  locale: string;
  sessionId: string;
  /** 'swap': an adult's phone switched into a child's account. */
  sessionKind: 'device' | 'swap';
}

export interface AppBindings {
  Bindings: Env;
  Variables: { auth: AuthInfo };
}
