import { useState } from 'react';
import { ArrowUpRight, Heart, Package, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatProductPrice, productStockLabel } from './productAvailability';
import './ProductCard.css';

const apiBase = new URL(import.meta.env.VITE_API_BASE_URL || '/', window.location.origin);

function getImage(product) {
  const image = product.main_image || product.images?.find((entry) => entry.is_main)?.image || product.images?.[0]?.image;
  if (!image) return null;
  try {
    return new URL(image, apiBase).href;
  } catch {
    return null;
  }
}

function getReviewSummary(product) {
  const ratings = (product.reviews ?? []).map(({ rating }) => Number(rating))
    .filter((rating) => rating >= 1 && rating <= 5);
  const reportedRating = Number(product.rating);
  const reportedCount = Number(product.review_count);

  if (reportedRating >= 1 && reportedRating <= 5 && reportedCount > 0) {
    return { rating: reportedRating, count: reportedCount };
  }
  if (ratings.length === 0) return null;
  return {
    rating: ratings.reduce((total, rating) => total + rating, 0) / ratings.length,
    count: ratings.length,
  };
}

export default function ProductCard({ product, featured = false }) {
  const [saved, setSaved] = useState(false);
  const [failedImage, setFailedImage] = useState(null);
  const image = getImage(product);
  const reviews = getReviewSummary(product);
  const price = formatProductPrice(product.price);
  const previousPrice = Number(product.price) < Number(product.original_price)
    ? formatProductPrice(product.original_price)
    : null;
  const discount = Number(product.discount_percentage);
  const detailsUrl = `/product/${product.id}`;
  let badge;

  if (product.status === false) badge = 'Unavailable';
  else if (discount > 0) badge = `${discount}% off`;
  else if (product.is_featured || featured) badge = 'Featured';
  else if (product.is_bestseller) badge = 'Bestseller';
  else if (product.is_trending) badge = 'Trending';

  return (
    <article className="product-tile">
      <div className="product-tile__media">
        {image && image !== failedImage ? (
          <img src={image} alt="" loading="lazy" decoding="async" onError={() => setFailedImage(image)} />
        ) : (
          <span className="product-tile__placeholder" aria-hidden="true"><Package size={38} /></span>
        )}
        {badge && <span className="product-tile__badge">{badge}</span>}
        <button
          className="product-tile__save"
          aria-label={`Save ${product.title}`}
          aria-pressed={saved}
          type="button"
          onClick={() => setSaved((current) => !current)}
        >
          <Heart aria-hidden="true" size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-tile__body">
        {product.categories?.length > 0 && (
          <ul className="product-tile__categories" aria-label="Categories">
            {product.categories.slice(0, 2).map((category) => (
              <li key={category.id ?? category.slug}>
                <Link to={`/products?category=${encodeURIComponent(category.id ?? category.slug)}`}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <h3>{product.title}</h3>
        {product.short_description && <p className="product-tile__description">{product.short_description}</p>}
        <div className="product-tile__info">
          <span className="product-tile__stock" data-in-stock={product.in_stock === true}>
            {productStockLabel(product)}
          </span>
          {reviews && (
            <span>
              <Star aria-hidden="true" size={14} />
              <span>{reviews.rating.toFixed(1)} ({reviews.count} {reviews.count === 1 ? 'review' : 'reviews'})</span>
            </span>
          )}
          {product.delivery_days > 0 && (
            <span>{product.delivery_days} {Number(product.delivery_days) === 1 ? 'day' : 'days'} delivery</span>
          )}
        </div>
        <div className="product-tile__bottom">
          <div className="product-tile__price">
            {price ?? 'Price unavailable'}
            {price && previousPrice && <del>{previousPrice}</del>}
          </div>
          <Link to={detailsUrl} className="product-tile__details" aria-label={`View details for ${product.title}`}>
            View details <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
