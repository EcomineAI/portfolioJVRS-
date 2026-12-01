// Contact form delivery through EmailJS, with a prefilled Gmail link as the fallback.
import { gmailCompose, profile } from '@data/profile.js';

const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Spelled out in full: Vite replaces these at build time.
const config = () => ({
  service_id: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || '',
  template_id: import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || '',
  user_id: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || '',
});

export const isValidEmail = value => EMAIL_RE.test(value.trim());

export const isEmailConfigured = () => Object.values(config()).every(Boolean);

export function gmailUrl({ name, email, message }) {
  const [n, e, m] = [name, email, message].map(s => s.trim());
  if (!n && !e && !m) return gmailCompose;
  const lines = [];
  if (m) lines.push(m);
  if (n || e) lines.push('', '---', [n, e].filter(Boolean).join(' · '));
  const params = new URLSearchParams({
    view: 'cm',
    to: profile.email,
    su: n ? `Portfolio inquiry from ${n}` : 'Hello from your portfolio',
    body: lines.join('\n'),
  });
  return `https://mail.google.com/mail/?${params}`;
}

/** Resolves when sent; throws when the request fails. */
export async function sendEmail({ name, email, message }) {
  const [n, e, m] = [name, email, message].map(s => s.trim());
  const res = await fetch(EMAILJS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...config(),
      template_params: {
        name: n,
        email: e,
        title: `Portfolio inquiry from ${n}`,
        from_name: n,
        from_email: e,
        reply_to: e,
        message: m,
        to_email: profile.email,
      },
    }),
  });
  if (!res.ok) throw new Error((await res.text().catch(() => '')) || `HTTP ${res.status}`);
}
