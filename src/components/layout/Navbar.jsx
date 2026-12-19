import { useState } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';
import bunnyLogo from '../../../logo.ico';
import { preloadTools } from '../../api/api';
import './Navbar.css';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Tools', to: '/products' },
  { label: 'About', to: '/about' },
];

function createRefractionMap() {
  const isChromium = navigator.userAgentData?.brands.some(({ brand }) => brand === 'Chromium')
    || /\b(?:Chrome|Chromium)\//.test(navigator.userAgent);
  if (!isChromium || !CSS.supports('backdrop-filter', 'url(#bunny-glass-refraction)')) {
    return null;
  }

  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const map = context.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (2 * x + 1) / size - 1;
      const dy = (2 * y + 1) / size - 1;
      const radius = Math.hypot(dx, dy);
      // Pull samples inward most strongly near the curved rim.
      const strength = (0.18 + 1.2 * radius ** 4) * Math.max(0, Math.min(1, (1 - radius) * 17));
      const pixel = (y * size + x) * 4;

      map.data[pixel] = 128 - dx * strength * 127;
      map.data[pixel + 1] = 128 - dy * strength * 127;
      map.data[pixel + 2] = 128;
      map.data[pixel + 3] = 255;
    }
  }

  context.putImageData(map, 0, 0);
  return canvas.toDataURL('image/png');
}

export default function Navbar() {
  const { pathname } = useLocation();
  const [refractionMap] = useState(createRefractionMap);
  const overHero = Boolean(matchPath('/', pathname));
  const isProductDetail = Boolean(matchPath('/product/:id', pathname));
  const selectedIndex = links.findIndex(({ to }) =>
    matchPath(to, pathname) || (to === '/products' && isProductDetail)
  );

  return (
    <header
      className={overHero ? 'bunny-header bunny-header--over-hero' : 'bunny-header'}
      data-refraction={Boolean(refractionMap) || undefined}
    >
      {refractionMap && (
        <svg className="bunny-nav__filter" width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            <filter
              id="bunny-glass-refraction"
              x="0" y="0" width="1" height="1"
              filterUnits="objectBoundingBox"
              primitiveUnits="objectBoundingBox"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="0.015" result="softBackdrop" />
              <feImage href={refractionMap} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="curvature" />
              <feDisplacementMap in="softBackdrop" in2="curvature" scale="0.9" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
      )}
      <Link to="/" className="bunny-header__brand" aria-label="Bunny Tools home">
        <img src={bunnyLogo} alt="" width="28" height="28" />
        <span>Bunny Tools</span>
      </Link>
      <nav
        className="bunny-nav"
        aria-label="Primary"
        style={{ '--bunny-selected-index': Math.max(0, selectedIndex) }}
      >
        <span
          className="bunny-nav__selection"
          data-hidden={selectedIndex < 0 || undefined}
          aria-hidden="true"
        />
        <ul className="bunny-nav__links">
          {links.map(({ label, to }, index) => (
            <li key={to}>
              <Link
                to={to}
                onPointerEnter={to === '/products' ? preloadTools : undefined}
                onFocus={to === '/products' ? preloadTools : undefined}
                className="bunny-nav__link"
                aria-current={index === selectedIndex ? (isProductDetail ? 'location' : 'page') : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link to="/products" className="bunny-header__order" onPointerEnter={preloadTools} onFocus={preloadTools}>
        Order Now
      </Link>
    </header>
  );
}
