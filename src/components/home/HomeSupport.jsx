import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import './HomeSupport.css';

const steps = [
  {
    title: 'Choose a plan',
    description: 'Open a product to see its available plans and prices.',
  },
  {
    title: 'Pay and upload your receipt',
    description: 'Follow the payment instructions at checkout and upload your receipt.',
  },
  {
    title: 'Get access after verification',
    description: 'Save your order ID to check the status while we verify your payment.',
  },
];

export default function HomeSupport() {
  return (
    <div className="home-support">
      <div className="home-support__layout">
        <section aria-labelledby="home-order-title">
          <h2 id="home-order-title">How to order.</h2>
          <ol className="home-support__steps">
            {steps.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="home-questions-title">
          <h2 id="home-questions-title">Common questions.</h2>
          <div className="home-support__questions">
            <details>
              <summary>Where do I find my order ID? <ChevronDown aria-hidden="true" size={18} /></summary>
              <p>Your order ID appears on the confirmation screen. You can also look up your order using your checkout email.</p>
            </details>
            <details>
              <summary>What if I have trouble with access? <ChevronDown aria-hidden="true" size={18} /></summary>
              <p>Contact support with your order ID and a short description of the issue.</p>
            </details>
            <details>
              <summary>Where can I check refund eligibility? <ChevronDown aria-hidden="true" size={18} /></summary>
              <p>See the <Link to="/refund-policy">refund policy</Link> for eligibility and the steps to submit a request.</p>
            </details>
          </div>
        </section>

        <Link className="home-support__action" to="/products">
          Browse subscriptions <ArrowUpRight aria-hidden="true" size={17} />
        </Link>
      </div>
    </div>
  );
}
