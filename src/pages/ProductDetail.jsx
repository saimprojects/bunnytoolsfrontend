import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, ImageOff } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ImageGallery from '../components/products/ImageGallery';
import ReviewList from '../components/products/ReviewList';
import ProductCard from '../components/products/ProductCard';
import { formatProductPrice, productStockLabel } from '../components/products/productAvailability';
import { OrderModal, SuccessModal } from '../components/order';
import { getProductAvailability, getProductById, getBankAccounts, getProducts } from '../api/api';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
}

function ProductDetailContent({ id }) {
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [bankLoading, setBankLoading] = useState(true);
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [purchaseNotice, setPurchaseNotice] = useState('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [orderResponse, setOrderResponse] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const checkoutRequest = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getProductById(id, { signal })
      .then((data) => {
        if (!signal.aborted) setProduct(data);
      })
      .catch(() => {
        if (!signal.aborted) setProduct(null);
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    getBankAccounts().then((accounts) => {
      if (signal.aborted) return;
      setBankAccounts(accounts.filter((account) => account.is_active));
      setBankLoading(false);
    });
    getProducts({ signal }).then((products) => {
      if (!signal.aborted) setAllProducts(products);
    });

    return () => {
      controller.abort();
      checkoutRequest.current?.abort();
    };
  }, [id]);

  async function handlePurchase() {
    if (product.can_purchase !== true || checkoutRequest.current) return;
    if (bankAccounts.length === 0) {
      setPurchaseNotice('No payment methods are available. Please try again later or contact support.');
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    checkoutRequest.current = controller;
    setCheckingAvailability(true);
    setPurchaseNotice('');

    try {
      const { price, stock_count, in_stock, unlimited_stock, can_purchase } =
        await getProductAvailability(id, { signal });
      if (signal.aborted) return;

      const checkedProduct = { ...product, price, stock_count, in_stock, unlimited_stock, can_purchase };
      setProduct(checkedProduct);
      if (can_purchase !== true) {
        setPurchaseNotice(stock_count === 0 ? 'This product just went out of stock.' : 'This product is currently unavailable for purchase.');
      } else if (Number(price) !== Number(product.price)) {
        setPurchaseNotice('The price changed. Review the new total before continuing.');
      } else {
        setCheckoutProduct(checkedProduct);
      }
    } catch {
      if (!signal.aborted) setPurchaseNotice('Couldn’t verify availability. Please try again.');
    } finally {
      checkoutRequest.current = null;
      if (!signal.aborted) setCheckingAvailability(false);
    }
  }

  function handleOrderSubmit(response) {
    setOrderResponse(response);
    setIsSuccessModalOpen(true);
  }

  if (loading) {
    return (
      <div className="product-detail product-detail--status">
        <div className="product-detail__status" role="status">Loading subscription details…</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail product-detail--status">
        <div className="product-detail__status">
          <h1>Product unavailable</h1>
          <p>The product you are looking for is unavailable.</p>
          <Link to="/products">Browse subscriptions <ArrowRight aria-hidden="true" size={17} /></Link>
        </div>
      </div>
    );
  }

  const relatedProducts = allProducts.filter((item) => item.id !== product.id).slice(0, 4);
  const price = formatProductPrice(product.price);
  const canPurchase = product.can_purchase === true && price !== null;
  let checkoutLabel = 'Proceed to Payment';
  if (!canPurchase) checkoutLabel = product.stock_count === 0 ? 'Out of stock' : 'Purchase unavailable';
  else if (bankLoading) checkoutLabel = 'Loading payment options…';
  else if (checkingAvailability) checkoutLabel = 'Checking price and stock…';

  return (
    <div className="product-detail">
      <div className="product-detail__content">
        <nav className="product-detail__breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight aria-hidden="true" size={14} />
          <Link to="/products">Tools</Link>
          <ChevronRight aria-hidden="true" size={14} />
          <span aria-current="page">{product.title}</span>
        </nav>

        <div className="product-detail__overview">
          <header className="product-detail__intro">
            {product.categories?.length > 0 && (
              <ul className="product-detail__categories" aria-label="Categories">
                {product.categories.map((category) => (
                  <li key={category.id}>
                    <Link to={`/products?category=${category.id}`}>{category.name}</Link>
                  </li>
                ))}
              </ul>
            )}
            <h1>{product.title}</h1>
            {product.reviews?.length > 0 && (
              <a className="product-detail__review-link" href="#product-detail-reviews">
                {product.reviews.length} {product.reviews.length === 1 ? 'customer review' : 'customer reviews'}
              </a>
            )}
          </header>

          <div className="product-detail__gallery">
            {product.images?.length > 0 ? (
              <ImageGallery key={product.id} images={product.images} />
            ) : (
              <div className="product-detail__no-image">
                <ImageOff aria-hidden="true" size={30} />
                <span>No preview available</span>
              </div>
            )}
          </div>

          <section className="product-detail__purchase" aria-labelledby="purchase-title">
            <h2 id="purchase-title">Price and availability</h2>
            <div className="product-detail__checkout">
              <dl className="product-detail__availability">
                <div>
                  <dt>Stock</dt>
                  <dd>{productStockLabel(product)}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd className="product-detail__total">{price ?? 'Price unavailable'}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handlePurchase}
                disabled={!canPurchase || bankLoading || checkingAvailability}
                aria-busy={canPurchase && (bankLoading || checkingAvailability)}
              >
                {checkoutLabel}
                {canPurchase && !bankLoading && !checkingAvailability && <ArrowRight aria-hidden="true" size={18} />}
              </button>
              <div role="status">
                {purchaseNotice ? <p className="product-detail__purchase-notice">{purchaseNotice}</p>
                  : canPurchase && <p>Access is activated after payment verification.</p>}
              </div>
            </div>
          </section>
        </div>

        {(product.description || product.warranty_info) && (
          <section className="product-detail__section" aria-labelledby="product-description-title">
            <h2 id="product-description-title">Product details</h2>
            <div className="product-detail__description">
              {product.description && <p>{product.description}</p>}
              {product.warranty_info && (
                <dl className="product-detail__warranty">
                  <dt>Warranty</dt>
                  <dd>{product.warranty_info}</dd>
                </dl>
              )}
            </div>
          </section>
        )}

        <section className="product-detail__section" id="product-detail-reviews" aria-labelledby="product-reviews-title">
          <h2 id="product-reviews-title">Customer reviews</h2>
          {product.reviews?.length > 0 ? (
            <div className="product-detail__review-surface">
              <ReviewList reviews={product.reviews} />
            </div>
          ) : (
            <p className="product-detail__empty-reviews">No reviews yet.</p>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="product-detail__section" aria-labelledby="related-products-title">
            <h2 id="related-products-title">Related subscriptions</h2>
            <div className="product-detail__related">
              {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </div>

      {checkoutProduct && (
        <OrderModal
          isOpen
          onClose={() => setCheckoutProduct(null)}
          product={checkoutProduct}
          bankAccounts={bankAccounts}
          onSuccess={handleOrderSubmit}
        />
      )}
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => {
          setIsSuccessModalOpen(false);
          navigate('/products');
        }}
        orderData={orderResponse}
      />
    </div>
  );
}
