import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './StoreUtility.css';

const packages = [
  {
    name: 'Software bundles',
    summary: 'Several tools in one package, with volume discounts and priority support.',
    price: 'From Rs. 15,000',
    term: 'Lifetime license',
  },
  {
    name: 'Individual licenses',
    summary: 'A single software license with regular updates and basic support.',
    price: 'From Rs. 5,000',
    term: 'Lifetime access',
  },
  {
    name: 'Enterprise solutions',
    summary: 'Custom software, white-label options, and dedicated support for teams.',
    price: 'Custom pricing',
    term: 'Annual license',
  },
];

export default function SoftwareSolutionsPage() {
  return (
    <div className="store-packages">
      <header>
        <h1 className="store-utility-title">Software packages.</h1>
        <p>Compare bundles, individual licenses, and options for teams.</p>
      </header>

      <ul className="store-packages__list">
        {packages.map(({ name, summary, price, term }) => (
          <li key={name}>
            <h2>{name}</h2>
            <p>{summary}</p>
            <strong>{price}</strong>
            <span>{term}</span>
            <Link to="/contact" aria-label={`Ask about ${name.toLowerCase()}`}>
              Ask about this package <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </li>
        ))}
      </ul>

      <Link className="store-utility-cta" to="/products">
        Browse subscriptions <ArrowUpRight aria-hidden="true" size={16} />
      </Link>
    </div>
  );
}
