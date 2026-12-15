import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Package, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProductsPage } from '../../api/api';
import { formatProductPrice, productStockLabel } from '../products/productAvailability';
import './ProductShowcase.css';

const motionPreference = '(prefers-reduced-motion: reduce)';
const apiBase = new URL(import.meta.env.VITE_API_BASE_URL, window.location.origin);
const loadingState = { products: [], status: 'loading' };

function ShowcaseCard({ product, copy }) {
  const image = product.main_image || product.images?.find(({ image }) => image)?.image;
  const [failedImage, setFailedImage] = useState(null);
  const price = formatProductPrice(product.price);

  return (
    <Link
      to={`/product/${product.id}`}
      className="product-showcase__card"
      aria-hidden={copy || undefined}
      tabIndex={copy ? -1 : undefined}
      draggable={false}
    >
      {image && failedImage !== image ? (
        <img
          className="product-showcase__image"
          src={new URL(image, apiBase).href}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedImage(image)}
        />
      ) : (
        <div className="product-showcase__placeholder" aria-hidden="true"><Package /></div>
      )}
      <span className="product-showcase__caption">
        <strong>{product.title}</strong>
        <small>
          <span>{price ?? 'Price unavailable'}</span>
          <span>{productStockLabel(product)}</span>
        </small>
      </span>
      <ArrowUpRight className="product-showcase__arrow" size={17} aria-hidden="true" />
    </Link>
  );
}

function ShowcaseRow({ products, speed, looping, running }) {
  const rowRef = useRef(null);
  const spanRef = useRef(0);
  const pauseUntil = useRef(0);
  const [copies, setCopies] = useState(2);

  useLayoutEffect(() => {
    if (!looping) return;
    const row = rowRef.current;
    const track = row.firstElementChild;

    function measureCycle() {
      const first = track.firstElementChild.getBoundingClientRect();
      const repeated = track.children[products.length].getBoundingClientRect();
      const span = repeated.left - first.left;
      if (span <= 0) return;
      spanRef.current = span;
      setCopies(Math.max(2, Math.ceil(row.clientWidth / span) + 1));
    }

    measureCycle();
    const observer = new ResizeObserver(measureCycle);
    observer.observe(row);
    return () => observer.disconnect();
  }, [looping, products.length]);

  useEffect(() => {
    if (!running) return;
    const row = rowRef.current;
    const hasHover = window.matchMedia('(hover: hover)');
    if (row.scrollLeft === 0) pauseUntil.current = performance.now() + 900;
    let position = row.scrollLeft;
    let lastScroll = position;
    let lastTime;
    let frame;

    function advance(time) {
      const elapsed = Math.min(time - (lastTime ?? time), 50) / 1000;
      const scroll = row.scrollLeft;
      const span = spanRef.current;
      lastTime = time;

      // Native horizontal swipes and keyboard scrolling take priority over the loop.
      if (Math.abs(scroll - lastScroll) > 1) pauseUntil.current = time + 900;
      if (!span || time < pauseUntil.current || row.matches(':focus-within')
        || (hasHover.matches && row.matches(':hover'))) {
        position = scroll;
      } else {
        position = ((position + speed * elapsed) % span + span) % span;
        row.scrollLeft = position;
      }

      lastScroll = row.scrollLeft;
      frame = requestAnimationFrame(advance);
    }

    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [running, speed]);

  return (
    <div
      ref={rowRef}
      className="product-showcase__row"
      onPointerDown={() => { pauseUntil.current = performance.now() + 900; }}
    >
      <div className="product-showcase__track">
        {Array.from({ length: looping ? copies : 1 }, (_, copy) => products.map((product) => (
          <ShowcaseCard key={`${copy}-${product.id}`} product={product} copy={copy > 0} />
        )))}
      </div>
    </div>
  );
}

export default function ProductShowcase() {
  const [{ products, status }, setLoadState] = useState(loadingState);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches);
  const rows = products.length >= 4
    ? [products.filter((_, index) => index % 2 === 0), products.filter((_, index) => index % 2 === 1)]
    : [products];
  const looping = !reducedMotion && products.length > 1;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getProductsPage({ ordering: 'newest', pageSize: 10, signal })
      .then(({ products }) => {
        if (!signal.aborted) setLoadState({ products, status: 'ready' });
      })
      .catch(() => {
        if (!signal.aborted) setLoadState({ products: [], status: 'error' });
      });

    return () => controller.abort();
  }, [loadAttempt]);

  function retryLoad() {
    setLoadState(loadingState);
    setLoadAttempt((attempt) => attempt + 1);
  }

  useEffect(() => {
    const query = window.matchMedia(motionPreference);
    const update = (event) => setReducedMotion(event.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.12);
    }, { threshold: 0.12 });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="product-showcase" ref={sectionRef} aria-labelledby="product-showcase-title">
      <div className="product-showcase__header">
        <h2 id="product-showcase-title">Featured Subscriptions</h2>
        <div className="product-showcase__controls">
          {looping && (
            <button
              type="button"
              className="product-showcase__pause"
              aria-label={paused ? 'Resume product motion' : 'Pause product motion'}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
            </button>
          )}
          <Link className="product-showcase__browse" to="/products">
            View all tools <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="product-showcase__rows">
          {rows.map((row, index) => (
            <ShowcaseRow
              key={index}
              products={row}
              speed={index === 0 ? 43 : -36}
              looping={looping}
              running={looping && visible && !paused}
            />
          ))}
        </div>
      ) : (
        <div className="product-showcase__status">
          <p role="status">
            {status === 'loading' ? 'Loading subscriptions…' : status === 'error' ? 'Subscriptions could not load.' : 'No subscriptions to show right now.'}
          </p>
          {status !== 'loading' && <button type="button" className="product-showcase__retry" onClick={retryLoad}>Retry</button>}
        </div>
      )}
    </section>
  );
}
