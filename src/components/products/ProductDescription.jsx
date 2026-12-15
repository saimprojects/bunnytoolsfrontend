import { useEffect, useMemo, useRef, useState } from 'react';
import TelegramEmoji from './TelegramEmoji';
import { renderDescription } from './description';
import { withLegacyEmoji } from './legacyEmoji';

export default function ProductDescription({ product }) {
  const { id, description, warranty_info: warranty } = product;
  const container = useRef(null);
  const [animate, setAnimate] = useState(null);
  const source = useMemo(() => withLegacyEmoji(id, description || ''), [id, description]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    function update() {
      setAnimate(visible && !document.hidden ? !motion.matches : null);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { rootMargin: '160px' });
    observer.observe(container.current);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return (
    <div className="product-detail__description" ref={container}>
      {source && renderDescription(source, TelegramEmoji, animate)}
      {warranty && (
        <dl className="product-detail__warranty">
          <dt>Warranty</dt>
          <dd>{renderDescription(warranty, TelegramEmoji, animate)}</dd>
        </dl>
      )}
    </div>
  );
}
