import { useState } from 'react';
import SectionHeading from '../components/SectionHeading';
import { useSite } from '../context/SiteContext';
import { api } from '../data/content';

export default function Contact() {
  const s = useSite();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);

    try {
      const r = await api('/api/contact', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      setNote(
        r.emailStatus === 'sent'
          ? 'Message received and emailed to our team.'
          : 'Message received in our dashboard. Email delivery is not currently confirmed.'
      );
      form.reset();
    } catch (e) {
      setNote(e.message);
    } finally {
      setBusy(false);
    }
  }

  const map = 'https://www.google.com/maps?q=' + encodeURIComponent(s.address);

  return (
    <section className="section">
      <SectionHeading eyebrow="Start a conversation" title={s.contactTitle}>
        Tell us about your next creative experience.
      </SectionHeading>
      <div className="contact-split">
        <form className="form contact-panel" onSubmit={submit}>
          <h2>Send a message.</h2>
          <label>
            Your name
            <input name="name" required maxLength={100} />
          </label>
          <label>
            Email address
            <input name="email" type="email" required maxLength={150} />
          </label>
          <label>
            Subject
            <input name="subject" required maxLength={150} />
          </label>
          <label>
            Your message
            <textarea name="message" rows={6} required maxLength={2000} />
          </label>
          <button className="button" disabled={busy}>
            {busy ? 'Sending…' : 'Send message ↗'}
          </button>
          {note && (
            <p role="status" className="notice">
              {note}
            </p>
          )}
        </form>

        <div className="contact-panel">
          <span className="eyebrow">Visit us</span>
          <h2>Norrsken House.</h2>
          <p>{s.address}</p>
          <iframe
            className="location-frame"
            title="Map of Norrsken House Kigali"
            src={map + '&output=embed'}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <a className="button" href={map} target="_blank" rel="noreferrer">
            Open location ↗
          </a>
          {s.email && (
            <p>
              <a href={'mailto:' + s.email}>{s.email}</a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
