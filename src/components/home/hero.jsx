import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { preloadTools } from '../../api/api';
import './Hero.css';
import ProductOrbit from './ProductOrbit';

const heroPhrases = [
  'ChatGPT',
  'Canva',
  'CapCut',
  'Claude',
  'Gemini',
];

export default function Hero({ products, loading }) {
  return (
    <section className={products.length || loading ? 'store-hero store-hero--orbit' : 'store-hero'} aria-labelledby="store-hero-title">
      {products.length > 0 && <ProductOrbit products={products} />}
      <div className="store-hero__content">
        <h1 id="store-hero-title" aria-label="Go pro with Bunny Tools">
          Go pro with
          <span className="store-hero__phrases" aria-hidden="true">
            {heroPhrases.map((phrase, index) => (
              <span className="store-hero__phrase" key={phrase} style={{ '--phrase-index': index }}>
                {phrase}
              </span>
            ))}
          </span>
        </h1>
        <p className="store-hero__summary">AI, design &amp; video subscriptions.</p>
        <div className="store-hero__actions">
          <Link to="/products" className="store-hero__browse" onPointerEnter={preloadTools} onFocus={preloadTools}>
            Browse plans
            <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
          <Link className="store-hero__inquiry" to="/contact">Get help</Link>
        </div>
      </div>
    </section>
  );
}
