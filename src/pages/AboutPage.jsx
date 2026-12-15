import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './AboutPage.css';

const categories = [
  { name: 'AI', description: 'Writing, research, and automation' },
  { name: 'Design', description: 'Graphics and visual content' },
  { name: 'Video', description: 'Editing and content creation' },
];

export default function AboutPage() {
  return (
    <div className="about-storefront">
      <section className="about-storefront__intro" aria-labelledby="about-storefront-title">
        <div className="about-storefront__copy">
          <h1 id="about-storefront-title">About <span>Bunny Tools</span></h1>
          <p>
            Bunny Tools sells subscriptions for AI, design, and video software. Browse the
            catalog to see which plans are available and what each one costs.
          </p>
          <Link to="/products" className="about-storefront__browse">
            Browse subscriptions <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>

        <section className="about-storefront__catalog" aria-labelledby="about-catalog-title">
          <h2 id="about-catalog-title">What you can shop for</h2>
          <dl>
            {categories.map(({ name, description }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </section>

      <section className="about-storefront__help" aria-labelledby="about-help-title">
        <h2 id="about-help-title">Help with your order</h2>
        <ul>
          <li>
            <Link to="/track-order">
              <span>
                <strong>Track an order</strong>
                <span>Check your order status using your order ID or email.</span>
              </span>
              <ArrowUpRight aria-hidden="true" size={20} />
            </Link>
          </li>
          <li>
            <Link to="/contact">
              <span>
                <strong>Contact support</strong>
                <span>Ask about a subscription, payment, or access to your tool.</span>
              </span>
              <ArrowUpRight aria-hidden="true" size={20} />
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
