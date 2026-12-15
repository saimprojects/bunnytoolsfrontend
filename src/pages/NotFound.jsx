import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './StoreUtility.css';

export default function NotFound() {
  return (
    <section className="store-missing" aria-labelledby="not-found-title">
      <h1 id="not-found-title">Page not found.</h1>
      <p>The page may have moved. Head home or look for a subscription in the catalog.</p>
      <div className="store-missing__actions">
        <Link className="store-utility-cta" to="/products">
          Browse subscriptions <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
        <Link to="/">Back to home</Link>
      </div>
    </section>
  );
}
