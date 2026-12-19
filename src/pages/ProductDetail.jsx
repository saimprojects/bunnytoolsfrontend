import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, ImageOff } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { useWhatsApp } from '../context/WhatsAppContext';
import { productOptions, selectedOffer, updateOffer, whatsappOrderUrl } from '../components/products/variantSelection';
import ImageGallery from '../components/products/ImageGallery';
import ReviewList from '../components/products/ReviewList';
import ProductCard from '../components/products/ProductCard';
import { formatProductPrice, productStockLabel } from '../components/products/productAvailability';
import { OrderModal, SuccessModal } from '../components/order';
import { getProductAvailability, getProductById, getBankAccounts, getProductsPage } from '../api/api';
import './ProductDetail.css';

const ProductDescription = lazy(() => import('../components/products/ProductDescription'));

export default function ProductDetail() {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
}

function ProductDetailContent({ id }) {
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [variantId, setVariantId] = useState(null);
  const { whatsappNumber, error: whatsappError, loading: whatsappLoading } = useWhatsApp();
  const product = selectedOffer(listing, variantId);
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
        if (signal.aborted) return;
        setListing(data);
        const requested = Number(new URLSearchParams(window.location.search).get('variant'));
        const option = data?.variants?.find((item) => item.id === requested);
        const fallback = !data?.can_purchase && data?.variants?.find((item) => item.can_purchase);
        setVariantId(option?.id ?? fallback?.id ?? null);
      })
      .catch(() => {
        if (!signal.aborted) setListing(null);
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    getBankAccounts().then((accounts) => {
      if (signal.aborted) return;
      setBankAccounts(accounts.filter((account) => account.is_active));
      setBankLoading(false);
    });
    getProductsPage().then(({ products }) => {
      if (!signal.aborted) setAllProducts(products);
    }).catch(() => {
      if (!signal.aborted) setAllProducts([]);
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
        await getProductAvailability(id, { signal, variantId });
      if (signal.aborted) return;

      const availability = { price, stock_count, in_stock, unlimited_stock, can_purchase };
      const checkedProduct = { ...product, ...availability };
      setListing((current) => updateOffer(current, variantId, availability));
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
  const options = productOptions(listing);
  const orderPage = window.location.origin + window.location.pathname + (variantId ? '?variant=' + variantId : '');
  const whatsappUrl = whatsappOrderUrl(whatsappError ? null : whatsappNumber, product, price, orderPage);
  let checkoutLabel = 'Get Your Now!';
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
            <h2 id="purchase-title">{options.length ? 'Choose your plan' : 'Price and availability'}</h2>
            {options.length > 0 && (
              <fieldset className="product-options" aria-labelledby="purchase-title" disabled={checkingAvailability}>
                {options.map((option) => (
                  <label key={option.id ?? 'base'} className="product-option" data-selected={variantId === option.id}>
                    <input
                      type="radio"
                      name="variant"
                      checked={variantId === option.id}
                      onChange={() => {
                        setVariantId(option.id);
                        setPurchaseNotice('');
                      }}
                    />
                    <span>
                      <strong>{option.label}</strong>
                      <small>{productStockLabel(option)}</small>
                    </span>
                    <b>{formatProductPrice(option.price) ?? 'Unavailable'}</b>
                  </label>
                ))}
              </fieldset>
            )}
            <div className="product-detail__checkout">
              <dl className="product-detail__availability" aria-live="polite">
                <div>
                  <dt>Stock</dt>
                  <dd data-in-stock={product.in_stock === true}>{productStockLabel(product)}</dd>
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
              <a
                className="product-detail__whatsapp"
                href={checkingAvailability ? undefined : whatsappUrl || undefined}
                aria-disabled={!whatsappUrl || checkingAvailability}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaWhatsapp aria-hidden="true" size={19} />
                Order on WhatsApp
              </a>
              {canPurchase && !whatsappLoading && !whatsappUrl && (
                <p>WhatsApp unavailable. <Link to="/contact">Contact support</Link></p>
              )}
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
            <Suspense fallback={<p role="status">Loading details…</p>}>
              <ProductDescription product={product} />
            </Suspense>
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
