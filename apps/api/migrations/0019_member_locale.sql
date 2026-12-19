-- The language of each member (push notifications, e-mails, labels).
-- Everyone who joined before the app was multilingual stays Polish.
ALTER TABLE member ADD COLUMN locale TEXT NOT NULL DEFAULT 'pl';
