import { useState } from 'react';
import { profile } from '@data/profile.js';
import { gmailUrl, isEmailConfigured, isValidEmail, sendEmail } from '@lib/sendEmail.js';
import { Section, TextLink } from '../components/ui.jsx';

const EMPTY = { name: '', email: '', message: '' };

function validate(f) {
  const errors = {};
  if (!f.name.trim()) errors.name = 'Enter your name.';
  if (!f.email.trim()) errors.email = 'Enter your email address.';
  else if (!isValidEmail(f.email)) errors.email = 'Enter an email address like name@example.com.';
  if (!f.message.trim()) errors.message = 'Write a message.';
  return errors;
}

function Field({ id, label, error, as: Tag = 'input', ...rest }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}

function Form() {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [trap, setTrap] = useState(''); // honeypot for spam bots
  const [status, setStatus] = useState('idle'); // idle | sending | sent | gmail | failed

  const bind = key => ({
    id: `contact-${key}`,
    name: key,
    value: fields[key],
    error: errors[key],
    disabled: status === 'sending',
    onChange: e => {
      const { value } = e.target;
      setFields(f => ({ ...f, [key]: value }));
      setErrors(prev => ({ ...prev, [key]: undefined }));
      setStatus('idle');
    },
  });

  const onSubmit = async e => {
    e.preventDefault();
    if (trap) return;
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    if (!isEmailConfigured()) {
      window.open(gmailUrl(fields), '_blank', 'noopener,noreferrer');
      setStatus('gmail');
      return;
    }
    setStatus('sending');
    try {
      await sendEmail(fields);
      setFields(EMPTY);
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <input className="sr-only" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={e => setTrap(e.target.value)} />
      <Field label="Name" autoComplete="name" required {...bind('name')} />
      <Field label="Email" type="email" autoComplete="email" required {...bind('email')} />
      <Field label="Message" as="textarea" rows={5} required {...bind('message')} />
      <div className="form__actions">
        <button type="submit" className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
        <TextLink href={gmailUrl(fields)}>Write in Gmail instead</TextLink>
      </div>
      <p className="form__status" role="status">
        {status === 'sent' && 'Message sent. I usually reply within a day or two.'}
        {status === 'gmail' && 'Gmail should have opened with your message filled in. If not, use the link above.'}
        {status === 'failed' && 'The message could not be sent. Use the Gmail link above, or email me directly.'}
      </p>
    </form>
  );
}

export default function Contact() {
  return (
    <Section id="contact" title="Contact" intro={`${profile.status}.`}>
      <div className="two-col">
        <Form />
        <ul className="plain-list">
          <li><span className="muted">Email</span><a className="link" href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><span className="muted">LinkedIn</span><TextLink href={profile.links.linkedin}>{profile.name.display}</TextLink></li>
          <li><span className="muted">GitHub</span><TextLink href={profile.links.github}>{profile.links.githubHandle}</TextLink></li>
          <li><span className="muted">OnlineJobs.ph</span><TextLink href={profile.links.onlinejobs}>My profile</TextLink></li>
          <li><span className="muted">Location</span><span>{profile.location} ({profile.timezone})</span></li>
        </ul>
      </div>
    </Section>
  );
}
