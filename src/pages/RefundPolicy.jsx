import { ArrowUpRight, Check, ChevronDown, ChevronRight, Info, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supportEmail as email } from '../support';
import './StoreUtility.css';
import './RefundPolicy.css';

const whatsappNumber = '+923446969962';
const whatsappUrl = `https://wa.me/${whatsappNumber.slice(1)}`;

const timeframes = [
  ['Refund Request Window', '3 Days'],
  ['Verification Period', '1-2 Days'],
  ['Refund Processing', '5 Working Days'],
  ['Support Response', '24-48 Hours'],
];

const eligibility = [
  'Product access link or account provided does not work',
  'Our technical team confirms the issue cannot be resolved',
  'Refund request made within 3 days of purchase',
  'You have cooperated with our support team for troubleshooting',
];

const exclusions = [
  ['Change of Mind', 'Decided you no longer want the product'],
  ['Accidental Purchase', 'Purchased by mistake or wrong product'],
  ['Incomplete Usage', 'Did not fully use the product features'],
  ['Compatibility Issues', 'Did not check system requirements'],
  ['Found Cheaper Elsewhere', 'Price difference after purchase'],
  ['Failure to Follow Instructions', 'Did not follow setup guidelines'],
];

const steps = [
  ['Contact Support', "Reach out within 3 days of purchase via email or WhatsApp. Provide your order details and describe the issue you're experiencing."],
  ['Technical Verification', 'Our team will verify the issue and attempt to resolve it. This typically takes 1-2 business days. We may ask for additional information.'],
  ['Refund Processing', 'If the issue cannot be resolved, your refund will be approved and processed within 5 working days to your original payment method.'],
];

const questions = [
  ['Can I get a refund if I change my mind?', 'No, since our products are digital and delivered instantly, we do not offer refunds for change of mind or accidental purchases.'],
  ["What if the product doesn't work?", 'Contact us immediately within 3 days. Our team will try to fix the issue. If unresolved, you may be eligible for a refund.'],
  ['How long does refund processing take?', 'Once approved, refunds are processed within 5 working days. Bank processing time varies.'],
  ['Can I transfer my purchase to someone else?', 'No, digital product licenses are non-transferable and tied to the original purchaser.'],
  ['What if I purchased the wrong plan?', 'Contact us within 24 hours. We may be able to help you upgrade/downgrade, but refunds are not guaranteed.'],
];

const tips = [
  'Keep your order confirmation email',
  'Take screenshots of any errors',
  'Describe the issue clearly',
  'Respond promptly to follow-up questions',
];

const summary = ['3-Day Window', 'Verified Issues Only', '5-Day Processing', 'Digital Products'];

function CheckList({ items }) {
  return (
    <ul className="refund-policy__checklist">
      {items.map((item) => (
        <li key={item}>
          <Check aria-hidden="true" size={16} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function RefundPolicy() {
  return (
    <div className="refund-policy">
      <header className="refund-policy__intro">
        <nav className="refund-policy__breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight aria-hidden="true" size={14} />
          <span aria-current="page">Refund Policy</span>
        </nav>
        <h1 className="store-utility-title">Refund policy.</h1>
        <p>Eligibility, deadlines, and how to submit a request.</p>
      </header>

      <section className="refund-policy__notice" aria-labelledby="refund-notice">
        <Info aria-hidden="true" size={21} />
        <div>
          <h2 id="refund-notice">Important Notice</h2>
          <p>
            Since our products are <strong>digital goods delivered instantly</strong>, all sales are final.
            Refunds will only be issued if the product access link or account does not work and our team
            is unable to fix it within a reasonable timeframe.
          </p>
        </div>
      </section>

      <section className="refund-policy__timeframes" aria-labelledby="refund-timeframes">
        <h2 id="refund-timeframes">Important Timeframes</h2>
        <dl>
          {timeframes.map(([label, time]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{time}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="refund-policy__layout">
        <div className="refund-policy__body">
          <section className="refund-policy__panel" aria-labelledby="refund-eligibility">
            <h2 id="refund-eligibility">When You're Eligible</h2>
            <CheckList items={eligibility} />
          </section>

          <section className="refund-policy__panel" aria-labelledby="refund-exclusions">
            <h2 id="refund-exclusions">Non-Refundable Situations</h2>
            <ul className="refund-policy__exclusions">
              {exclusions.map(([name, description]) => (
                <li key={name}>
                  <X aria-hidden="true" size={16} />
                  <div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="refund-policy__panel" aria-labelledby="refund-process">
            <h2 id="refund-process">Refund Process</h2>
            <ol className="refund-policy__steps">
              {steps.map(([name, description]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="refund-policy__panel" aria-labelledby="refund-faqs">
            <h2 id="refund-faqs">Frequently Asked Questions</h2>
            <div className="refund-policy__faqs">
              {questions.map(([question, answer]) => (
                <details key={question}>
                  <summary>
                    <span>{question}</span>
                    <ChevronDown aria-hidden="true" size={17} />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside className="refund-policy__aside" aria-label="Refund support">
          <section className="refund-policy__panel refund-policy__contact" aria-labelledby="refund-help">
            <h2 id="refund-help">Need Help?</h2>
            <dl>
              <div>
                <dt>Email Support</dt>
                <dd><a href={`mailto:${email}`}>{email}</a></dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>{whatsappNumber}</dd>
              </div>
              <div>
                <dt>Response Time</dt>
                <dd>24-48 Hours</dd>
              </div>
            </dl>
            <div className="refund-policy__actions">
              <a className="store-utility-cta" href={whatsappUrl} target="_blank" rel="noreferrer">
                Chat on WhatsApp <ArrowUpRight aria-hidden="true" size={16} />
              </a>
              <Link className="refund-policy__secondary" to="/contact">Contact Support</Link>
            </div>
          </section>

          <section className="refund-policy__panel" aria-labelledby="refund-tips">
            <h2 id="refund-tips">Tips for Smooth Resolution</h2>
            <CheckList items={tips} />
          </section>
        </aside>
      </div>

      <section className="refund-policy__panel refund-policy__summary" aria-labelledby="refund-summary">
        <div>
          <h2 id="refund-summary">Policy Summary</h2>
          <p>Everything you need to know at a glance</p>
        </div>
        <div className="refund-policy__actions">
          <Link className="store-utility-cta" to="/products">
            Browse Products <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
          <a className="refund-policy__secondary" href={whatsappUrl} target="_blank" rel="noreferrer">Contact Support</a>
        </div>
        <CheckList items={summary} />
      </section>

      <p className="refund-policy__updated">Last updated: <time dateTime="2026-05">May 2026</time> · Bunny Tools Refund Policy</p>
    </div>
  );
}
