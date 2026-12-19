import { useEffect, useState } from 'react';
import { ArrowUpRight, Copy, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getWhatsAppNumber } from '../api/api';
import { supportEmail } from '../support';
import './SupportPages.css';

const defaultMessage = "Hello Bunny Tools! I'm interested in your software products and would like more information.";
const messageTemplates = [
  { label: 'Choosing a tool', message: 'Hello! I need help choosing the right software.' },
  { label: 'Request a quote', message: "Hello! I'd like a quotation for bulk purchase." },
];

export default function ContactPage() {
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [copyStatus, setCopyStatus] = useState('');
  const phone = number.replace(/\D/g, '');
  const whatsappURL = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message.trim() || defaultMessage);

  useEffect(() => {
    let cancelled = false;

    getWhatsAppNumber().then((value) => {
      if (!cancelled) {
        setNumber(value || '');
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [attempt]);

  function retry() {
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(number);
      setCopyStatus('Number copied.');
    } catch {
      setCopyStatus('Select the displayed number to copy it manually.');
    }
  }

  return (
    <div className="support-storefront">
      <div className="support-storefront__intro">
        <div className="support-storefront__lead">
          <h1>Contact Bunny Tools</h1>
          <p>Ask about a subscription, get a quote, or get help accessing your software.</p>

          <div className="support-storefront__alternatives" role="group" aria-label="Other ways to get help">
            <a href={`mailto:${supportEmail}`}>{supportEmail} <ArrowUpRight size={17} aria-hidden="true" /></a>
            {phone && <a href={'tel:+' + phone}>Call support <ArrowUpRight size={17} aria-hidden="true" /></a>}
            <Link to="/track-order">Track an order <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>

        <section className="support-storefront__panel support-contact" aria-labelledby="support-whatsapp-title">
          <h2 id="support-whatsapp-title">WhatsApp support</h2>
          <div className="support-contact__number" aria-busy={loading}>
            {loading ? (
              <p role="status">Loading WhatsApp number…</p>
            ) : phone ? (
              <>
                <span>{number}</span>
                <button type="button" className="support-storefront__quiet" onClick={copyNumber}>
                  <Copy size={15} aria-hidden="true" /> Copy number
                </button>
              </>
            ) : (
              <>
                <p role="status">The WhatsApp number is unavailable.</p>
                <button type="button" className="support-storefront__quiet" onClick={retry}>Try again</button>
              </>
            )}
          </div>
          {copyStatus && <p className="support-storefront__feedback" role="status">{copyStatus}</p>}

          <label htmlFor="support-message">Message <span>(optional)</span></label>
          <textarea
            id="support-message"
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tell us how we can help"
          />
          <div className="support-contact__templates" role="group" aria-label="Message templates">
            {messageTemplates.map((template) => (
              <button
                key={template.label}
                type="button"
                className="support-storefront__quiet"
                aria-pressed={message === template.message}
                onClick={() => setMessage(template.message)}
              >
                {template.label}
              </button>
            ))}
          </div>
          {phone ? (
            <a className="support-storefront__primary" href={whatsappURL} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={17} aria-hidden="true" /> Open WhatsApp
            </a>
          ) : (
            <button type="button" className="support-storefront__primary" disabled>
              <MessageCircle size={17} aria-hidden="true" /> Open WhatsApp
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
