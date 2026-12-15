import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, MessageSquareText, Search, Star, ThumbsUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getReviews } from '../api/api';
import './ReviewPage.css';

const pageSize = 9;
const ratings = [5, 4, 3, 2, 1];
const dateFormatter = new Intl.DateTimeFormat('en-PK', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Karachi',
});
const sorts = [
  ['newest', 'Newest first'],
  ['oldest', 'Oldest first'],
  ['highest', 'Highest rating'],
  ['lowest', 'Lowest rating'],
  ['helpful', 'Most helpful'],
];

function ReviewCard({ review, helpful, onHelpful }) {
  const rating = Number(review.rating);
  const date = new Date(review.created_at);
  const totalHelpful = Number(review.helpful_count);
  const hasHelpfulCount = review.helpful_count != null && Number.isFinite(totalHelpful);

  return (
    <article className="review-card">
      <div className="review-card__meta">
        <h2>{review.customer_name || review.user?.name || 'Customer'}</h2>
        {review.created_at && !Number.isNaN(date.getTime()) && (
          <time dateTime={review.created_at}>{dateFormatter.format(date)}</time>
        )}
      </div>
      {rating >= 1 && rating <= 5 && (
        <span className="review-card__rating">
          <Star aria-hidden="true" size={16} fill="currentColor" /> {rating} out of 5
        </span>
      )}
      {review.comment && <p>{review.comment}</p>}
      <div className="review-card__actions">
        {review.product?.id != null && review.product.title && (
          <Link to={`/product/${review.product.id}`}>
            {review.product.title} <ArrowUpRight aria-hidden="true" size={14} />
          </Link>
        )}
        <button type="button" aria-pressed={helpful} onClick={onHelpful}>
          <ThumbsUp aria-hidden="true" size={16} />
          Helpful{hasHelpfulCount && ` (${totalHelpful + Number(helpful)})`}
        </button>
      </div>
    </article>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const [requestNumber, setRequestNumber] = useState(0);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState('');
  const [product, setProduct] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [helpful, setHelpful] = useState(() => new Set());

  useEffect(() => {
    let active = true;
    getReviews()
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Unexpected reviews response');
        if (active) setReviews(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, [requestNumber]);

  const loadedReviews = reviews ?? [];
  const loading = reviews === null && !error;
  const relatedProducts = new Map();
  for (const review of loadedReviews) {
    if (review.product?.id != null && review.product.title) {
      relatedProducts.set(String(review.product.id), review.product.title);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = loadedReviews.filter((review) => (
    (!rating || Number(review.rating) >= Number(rating))
    && (!product || String(review.product?.id) === product)
    && (!query || [review.customer_name, review.user?.name, review.comment, review.product?.title]
      .some((value) => value?.toLowerCase().includes(query)))
  ));

  function helpfulCount(review) {
    return (Number(review.helpful_count) || 0) + Number(helpful.has(review.id));
  }

  filtered.sort((a, b) => {
    if (sort === 'highest') return Number(b.rating) - Number(a.rating);
    if (sort === 'lowest') return Number(a.rating) - Number(b.rating);
    if (sort === 'helpful') return helpfulCount(b) - helpfulCount(a);
    if (sort === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function resetFilters() {
    setSearch('');
    setRating('');
    setProduct('');
    setSort('newest');
    setPage(1);
  }

  function retry() {
    setReviews(null);
    setError(false);
    setRequestNumber((current) => current + 1);
  }

  function toggleHelpful(id) {
    setHelpful((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="customer-reviews">
      <div className="customer-reviews__inner">
        <h1>Customer reviews.</h1>

        {loadedReviews.length > 0 && (
          <div className="customer-reviews__filters" role="group" aria-label="Filter customer reviews">
            <label className="customer-reviews__search">
              <span>Search</span>
              <span>
                <Search aria-hidden="true" size={17} />
                <input
                  type="search"
                  placeholder="Search reviews"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
              </span>
            </label>
            <label>
              <span>Rating</span>
              <select value={rating} onChange={(event) => { setRating(event.target.value); setPage(1); }}>
                <option value="">All ratings</option>
                {ratings.map((value) => (
                  <option key={value} value={value}>{value} {value === 1 ? 'star' : 'stars'} and up</option>
                ))}
              </select>
            </label>
            {relatedProducts.size > 0 && (
              <label>
                <span>Product</span>
                <select value={product} onChange={(event) => { setProduct(event.target.value); setPage(1); }}>
                  <option value="">All products</option>
                  {Array.from(relatedProducts, ([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
            )}
            <label>
              <span>Sort by</span>
              <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
                {sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        )}

        <section className="customer-reviews__results" aria-label="Review results" aria-busy={loading}>
          {loading && <p role="status">Loading reviews…</p>}
          {!loading && visible.length === 0 && (
            <div className="customer-reviews__empty">
              <MessageSquareText aria-hidden="true" size={28} />
              <h2>{error ? 'Couldn’t load reviews.' : 'No reviews to display.'}</h2>
              {error && <button type="button" onClick={retry}>Try again</button>}
              {!error && loadedReviews.length > 0 && <button type="button" onClick={resetFilters}>Clear filters</button>}
              {!error && loadedReviews.length === 0 && (
                <Link to="/products">Browse subscriptions <ArrowUpRight aria-hidden="true" size={16} /></Link>
              )}
            </div>
          )}
          {visible.length > 0 && (
            <>
              <p role="status">{filtered.length} {filtered.length === 1 ? 'review' : 'reviews'}</p>
              <div className="customer-reviews__grid">
                {visible.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    helpful={helpful.has(review.id)}
                    onHelpful={() => toggleHelpful(review.id)}
                  />
                ))}
              </div>
            </>
          )}
          {totalPages > 1 && (
            <nav className="customer-reviews__pagination" aria-label="Review pages">
              <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft aria-hidden="true" size={19} />
              </button>
              <span aria-live="polite">Page {page} of {totalPages}</span>
              <button type="button" aria-label="Next page" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight aria-hidden="true" size={19} />
              </button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
