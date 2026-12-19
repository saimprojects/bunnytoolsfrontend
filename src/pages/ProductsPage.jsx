import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProductsPage, getCategories } from '../api/api';
import ProductCard from '../components/products/ProductCard';
import './ProductsPage.css';

const pageSize = 12;
const emptyPrice = { min: '', max: '' };
const sorting = [
  ['newest', 'Newest first'],
  ['oldest', 'Oldest first'],
  ['price-low', 'Price, low to high'],
  ['price-high', 'Price, high to low'],
  ['name', 'Name, A to Z'],
];

function matchesCategory(category, selected) {
  return String(category.id) === selected || category.slug === selected;
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || '';
  const [catalog, setCatalog] = useState(null);
  const [categories, setCategories] = useState([]);
  const [request, setRequest] = useState(null);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [price, setPrice] = useState(emptyPrice);
  const [draftPrice, setDraftPrice] = useState(emptyPrice);
  const [priceError, setPriceError] = useState(false);
  const filters = useMemo(() => ({
    category: selectedCategory,
    search,
    ordering: sortBy,
    minPrice: price.min,
    maxPrice: price.max,
  }), [selectedCategory, search, sortBy, price.min, price.max]);
  const page = request?.filters === filters ? request.page : 1;
  const attempt = request?.filters === filters ? request.attempt : 0;

  useEffect(() => {
    const controller = new AbortController();
    getCategories({ signal: controller.signal }).then((categories) => {
      if (!controller.signal.aborted) setCategories(categories);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProducts() {
      try {
        const result = await getProductsPage({ ...filters, page, pageSize, signal });
        if (signal.aborted) return;
        setCatalog((previous) => ({
          filters, page, attempt, failed: false,
          ...result,
          products: page > 1 && previous?.filters === filters
            ? [...previous.products, ...result.products]
            : result.products,
        }));
      } catch {
        if (signal.aborted) return;
        setCatalog((previous) => ({
          ...(page > 1 && previous?.filters === filters ? previous : { products: [], total: 0, hasMore: false }),
          filters, page, attempt, failed: true,
        }));
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [filters, page, attempt]);

  const currentCatalog = catalog?.filters === filters ? catalog : null;
  const pending = currentCatalog?.page !== page || currentCatalog?.attempt !== attempt;
  const loading = pending && page === 1;
  const loadingMore = pending && page > 1;
  const failed = !pending && currentCatalog?.failed;
  const visibleProducts = currentCatalog?.products ?? [];
  const resultLabel = currentCatalog?.total === 1 ? 'subscription' : 'subscriptions';
  const activeCategory = categories.find((category) => matchesCategory(category, selectedCategory));
  const categoryValue = activeCategory ? String(activeCategory.id) : selectedCategory;
  const hasFilters = Boolean(selectedCategory || query || price.min || price.max || sortBy !== 'newest');

  function changeCategory(category) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (category) next.set('category', category);
      else next.delete('category');
      return next;
    });
  }

  function applyPrice(event) {
    event.preventDefault();
    if (draftPrice.max !== '' && Number(draftPrice.min) > Number(draftPrice.max)) {
      setPriceError(true);
      return;
    }
    setPriceError(false);
    setPrice(draftPrice);
  }

  function clearFilters() {
    changeCategory('');
    setQuery('');
    setSearch('');
    setSortBy('newest');
    setPrice(emptyPrice);
    setDraftPrice(emptyPrice);
    setPriceError(false);
  }

  function reloadCatalog() {
    setRequest({ filters, page, attempt: attempt + 1 });
  }

  return (
    <div className="catalog-page">
      <div className="catalog-page__inner">
        <header className="catalog-page__heading">
          <div>
            <h1>Browse subscriptions.</h1>
            <p>Find the AI, design, or video tool you need and check its price and availability.</p>
          </div>
          <Link className="catalog-page__track" to="/track-order">
            Track an order <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </header>

        <div className="catalog-page__filters" role="group" aria-label="Filter subscriptions">
          <label className="catalog-page__search">
            <span>Search</span>
            <span>
              <Search aria-hidden="true" size={18} />
              <input
                type="search"
                placeholder="Search tools"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </span>
          </label>
          <label>
            <span>Category</span>
            <select aria-label="Category" value={categoryValue} onChange={(event) => changeCategory(event.target.value)}>
              <option value="">All categories</option>
              {selectedCategory && !activeCategory && (
                <option value={selectedCategory}>Selected category</option>
              )}
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>{category.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Sort by</span>
            <select
              aria-label="Sort by"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              {sorting.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>

          <div className="catalog-page__extras">
            <details className="catalog-page__price">
              <summary>
                <SlidersHorizontal aria-hidden="true" size={16} />
                Price range
                <ChevronDown aria-hidden="true" size={15} />
              </summary>
              <form onSubmit={applyPrice}>
                <label>
                  <span>Min (PKR)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Any"
                    value={draftPrice.min}
                    onChange={(event) => setDraftPrice({ ...draftPrice, min: event.target.value })}
                  />
                </label>
                <label>
                  <span>Max (PKR)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Any"
                    value={draftPrice.max}
                    onChange={(event) => setDraftPrice({ ...draftPrice, max: event.target.value })}
                  />
                </label>
                <button className="catalog-page__button" type="submit">Apply price</button>
                {priceError && <p role="alert">Enter a maximum at least as high as the minimum.</p>}
              </form>
            </details>
            {hasFilters && (
              <button className="catalog-page__clear" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        <section className="catalog-page__results" aria-label="Subscription results" aria-busy={pending}>
          <p className="catalog-page__count" role="status">
            {loading ? 'Loading subscriptions…' : currentCatalog && (!failed || page > 1) && (
              `${visibleProducts.length} of ${currentCatalog.total} ${resultLabel}`
            )}
          </p>
          {loading && (
            <div className="catalog-page__grid" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => <div key={index} className="catalog-page__skeleton" />)}
            </div>
          )}
          {!loading && visibleProducts.length === 0 && (
            <div className="catalog-page__feedback">
              <h2>{failed ? 'Couldn’t load subscriptions.' : 'No subscriptions found.'}</h2>
              <p>{failed || !hasFilters ? 'Try loading the catalog again.' : 'Try another search or clear your filters.'}</p>
              <button
                className="catalog-page__button"
                type="button"
                onClick={!failed && hasFilters ? clearFilters : reloadCatalog}
              >
                {!failed && hasFilters ? 'Clear filters' : 'Try again'}
              </button>
            </div>
          )}
          {visibleProducts.length > 0 && (
            <div className="catalog-page__grid">
              {visibleProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 3} />
              ))}
            </div>
          )}
          {currentCatalog?.hasMore && (
            <div className="catalog-page__more">
              {failed && <p role="alert">Couldn’t load more subscriptions.</p>}
              <button
                className="catalog-page__button"
                type="button"
                disabled={loadingMore}
                onClick={failed ? reloadCatalog : () => setRequest({ filters, page: page + 1, attempt: 0 })}
              >
                {loadingMore ? 'Loading subscriptions…' : failed ? 'Try again' : 'Load more subscriptions'}
                <ChevronDown aria-hidden="true" size={17} />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
