import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { makeOrbit, orbitPosition } from './orbitPath';
import './ProductOrbit.css';

const apiBase = new URL(import.meta.env.VITE_API_BASE_URL, window.location.origin);

function OrbitImage({ product, eager }) {
  const [failedIcon, setFailedIcon] = useState(null);
  const showIcon = product.circle_icon && product.circle_icon !== failedIcon;
  const source = new URL(showIcon ? product.circle_icon : product.main_image, apiBase);
  if (source.hostname === 'res.cloudinary.com') source.protocol = 'https:';
  const thumbnail = source.hostname === 'res.cloudinary.com'
    ? source.href.replace('/image/upload/', '/image/upload/c_limit,w_320,q_auto,f_auto/')
    : source.href;
  return (
    <img
      className={showIcon ? 'product-orbit__icon' : undefined}
      src={thumbnail}
      alt=""
      draggable={false}
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      onError={(event) => {
        if (event.currentTarget.src !== source.href) event.currentTarget.src = source.href;
        else if (showIcon && product.main_image) setFailedIcon(product.circle_icon);
      }}
    />
  );
}

export default function ProductOrbit({ products }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    const orbit = container.current;
    const cards = Array.from(orbit.children);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hover = window.matchMedia('(hover: hover)');
    const leadImage = cards[0].querySelector('img');
    let ready = leadImage.complete;
    let layout;
    let inView = false;
    let elapsed = 0;
    let previousTime;
    let frame;
    let lastIndex = -1;

    function draw() {
      const { slots, point, width, height } = layout;
      const position = orbitPosition(elapsed, slots);
      const index = Math.floor(position);
      const offset = position - index;
      // Only the visible segment moves, even when the entire catalog is selected.
      if (index !== lastIndex) {
        if (index >= slots && slots < cards.length) {
          cards[(index - slots) % cards.length].style.visibility = 'hidden';
        }
        const next = cards[(index + 1) % cards.length].querySelector('img');
        next.loading = 'eager';
        lastIndex = index;
      }
      for (let slot = 0; slot < slots && slot <= index; slot++) {
        const card = cards[(index - slot) % cards.length];
        const progress = (slot + offset) / slots;
        const { x, y } = point(progress);
        // Keep the fade short even with just one or two selected products.
        const edge = Math.min(progress, 1 - progress);
        const strength = Math.min(1, edge / Math.min(0.06, 0.36 / slots));
        const side = 2 * x / width - 1;
        const scale = 1 - 0.14 * (y / height) - 0.12 * (1 - strength);
        card.style.visibility = strength > 0.1 ? 'visible' : 'hidden';
        card.style.setProperty('--visibility', strength);
        card.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        card.style.setProperty('--tilt', `${side * 15}deg`);
        card.style.setProperty('--depth', scale);
        card.style.setProperty('--shift', `${-side * 34}%`);
      }
    }

    function tick(time) {
      elapsed += Math.min(time - (previousTime ?? time), 50) / 1000;
      previousTime = time;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function updateMotion() {
      cancelAnimationFrame(frame);
      previousTime = undefined;
      if (!inView || !ready || !layout || reduced.matches || orbit.matches(':focus-within')
        || (hover.matches && orbit.querySelector('a:hover'))) return;
      frame = requestAnimationFrame(tick);
    }

    function measure() {
      const { clientWidth: width, clientHeight: height } = orbit;
      cards.forEach((card) => card.removeAttribute('style'));
      lastIndex = -1;
      if (!reduced.matches && width && height) {
        const size = cards[0].offsetWidth;
        layout = { width, height, ...makeOrbit(width, height, size, cards.length) };
        draw();
      }
      updateMotion();
    }

    // Give cold image caches a head start so the entrance is visible on first load.
    function start() {
      if (ready) return;
      ready = true;
      updateMotion();
    }
    leadImage.addEventListener('load', start);
    const startTimeout = window.setTimeout(start, 1200);
    const resize = new ResizeObserver(measure);
    resize.observe(orbit);
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateMotion();
    });
    visibility.observe(orbit);
    reduced.addEventListener('change', measure);
    const events = ['pointerover', 'pointerout', 'focusin', 'focusout'];
    events.forEach((type) => orbit.addEventListener(type, updateMotion));
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(startTimeout);
      leadImage.removeEventListener('load', start);
      visibility.disconnect();
      resize.disconnect();
      reduced.removeEventListener('change', measure);
      events.forEach((type) => orbit.removeEventListener(type, updateMotion));
    };
  }, [products]);

  return (
    <div ref={container} className="product-orbit" role="group" aria-label="Explore subscriptions">
      {products.map((product, index) => (
        <Link
          key={product.id}
          to={`/product/${product.id}`}
          className="product-orbit__card"
          aria-label={product.title}
          draggable={false}
        >
          <span className="product-orbit__frame">
            <OrbitImage product={product} eager={index < 10} />
          </span>
          <span className="product-orbit__title" aria-hidden="true">{product.title}</span>
        </Link>
      ))}
    </div>
  );
}
