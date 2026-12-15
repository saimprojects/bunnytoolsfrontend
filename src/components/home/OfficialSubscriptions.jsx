import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { subscriptionBrands } from './subscriptionBrands';
import './OfficialSubscriptions.css';

export default function OfficialSubscriptions() {
  return (
    <section className="official-subscriptions" aria-labelledby="official-subscriptions-title">
      <div className="official-subscriptions__layout">
        <div className="official-subscriptions__intro">
          <div>
            <h2 id="official-subscriptions-title">Official Subscriptions</h2>
            <p>Digital tool subscriptions for the apps you use.</p>
          </div>
          <Link to="/products" className="official-subscriptions__link">
            Explore Subscriptions
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </div>

        <ul className="official-subscriptions__brands">
          {subscriptionBrands.map(({ id, name, logo }) => (
            <li key={id} className={`official-subscriptions__brand official-subscriptions__brand--${id}`}>
              <span className="official-subscriptions__mark">
                <img src={logo} width="37" height="37" alt="" loading="lazy" decoding="async" />
              </span>
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
