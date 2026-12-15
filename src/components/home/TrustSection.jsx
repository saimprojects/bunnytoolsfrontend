import { ArrowUpRight, CreditCard, Headphones, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import './TrustSection.css';

export default function TrustSection() {
  return (
    <section className="subscription-trust" aria-labelledby="subscription-trust-title">
      <div className="subscription-trust__content">
        <h2 id="subscription-trust-title">Checkout, tracking, and support.</h2>

        <ul className="subscription-trust__list">
          <li>
            <CreditCard aria-hidden="true" size={24} />
            <h3>Payment options</h3>
            <p>See available payment methods and instructions at checkout.</p>
          </li>
          <li>
            <PackageCheck aria-hidden="true" size={24} />
            <h3>Order tracking</h3>
            <p>Check your order status with your order ID or email.</p>
            <Link to="/track-order">Track order <ArrowUpRight aria-hidden="true" size={15} /></Link>
          </li>
          <li>
            <Headphones aria-hidden="true" size={24} />
            <h3>Subscription support</h3>
            <p>Get help with your order, setup, or access.</p>
            <Link to="/contact">Contact support <ArrowUpRight aria-hidden="true" size={15} /></Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
