import { useState } from 'react';
import { Package } from 'lucide-react';
import './ProductMedia.css';

const apiBase = new URL(import.meta.env.VITE_API_BASE_URL || '/', window.location.origin);
const sizes = '(max-width: 510px) 90vw, (max-width: 910px) 44vw, (max-width: 1333px) 29vw, 384px';

function productImage(product) {
  const path = product.main_image || product.images?.find((entry) => entry.is_main)?.image || product.images?.[0]?.image;
  if (!path) return null;
  try {
    const url = new URL(path, apiBase);
    if (url.hostname === 'res.cloudinary.com') url.protocol = 'https:';
    return url;
  } catch {
    return null;
  }
}

export default function ProductMedia({ product, priority = false, children }) {
  const [failed, setFailed] = useState(null);
  const url = productImage(product);
  const original = url?.href;
  const responsive = url?.hostname === 'res.cloudinary.com' && url.pathname.includes('/image/upload/')
    && failed?.preview !== original;
  const preview = (width) => original.replace('/image/upload/', `/image/upload/c_limit,w_${width},q_auto,f_auto/`);

  return (
    <div className="product-media">
      {original && failed?.original !== original ? (
        <img
          src={responsive ? preview(480) : original}
          srcSet={responsive ? [320, 480, 768, 1024].map((w) => `${preview(w)} ${w}w`).join(', ') : undefined}
          sizes={responsive ? sizes : undefined}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={() => setFailed(responsive ? { preview: original } : { original })}
        />
      ) : <Package aria-hidden="true" size={38} />}
      {children}
    </div>
  );
}
