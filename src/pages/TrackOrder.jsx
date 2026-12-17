import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackOrderById, trackOrdersByEmail } from '../api/api';
import './SupportPages.css';

const statusText = {
  PENDING: 'Pending verification',
  PROCESSING: 'Processing',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};
const orderStages = ['PENDING', 'PROCESSING', 'COMPLETED'];
const dateFormatter = new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeStyle: 'short' });
const notFoundMessage = 'No orders found. Check your order ID or checkout email and try again.';

function OrderDetails({ order }) {
  const stageIndex = orderStages.indexOf(order.status);
  const placedAt = new Date(order.created_at);
  const hasDate = order.created_at && !Number.isNaN(placedAt.getTime());
  const hasPlan = Boolean(order.plan_details);

  return (
    <article className="support-storefront__panel support-order">
      <header>
        <div>
          <h3>Order #{order.id}</h3>
          {hasDate && <time dateTime={placedAt.toISOString()}>{dateFormatter.format(placedAt)}</time>}
        </div>
        <span className="support-order__badge" data-status={order.status}>
          {statusText[order.status] || 'Order received'}
        </span>
      </header>

      {stageIndex >= 0 && (
        <ol className="support-order__progress" aria-label="Order progress">
          {orderStages.map((stage, index) => (
            <li key={stage} aria-current={index === stageIndex ? 'step' : undefined} data-reached={index <= stageIndex}>
              {stage === 'PENDING' ? 'Pending' : statusText[stage]}
            </li>
          ))}
        </ol>
      )}

      <div className="support-order__details">
        <section>
          <h4>Customer</h4>
          <dl>
            <div><dt>Name</dt><dd>{order.customer_name || '—'}</dd></div>
            <div><dt>Email</dt><dd>{order.customer_email || '—'}</dd></div>
            <div><dt>Phone</dt><dd>{order.customer_phone || '—'}</dd></div>
          </dl>
        </section>
        <section>
          <h4>Subscription</h4>
          <dl>
            <div><dt>Tool</dt><dd>{order.product_details?.title || 'Product'}</dd></div>
            {order.variant_label && <div><dt>Option</dt><dd>{order.variant_label}</dd></div>}
            {hasPlan && <div><dt>Plan</dt><dd>{order.plan_details.title}</dd></div>}
            {hasPlan && order.plan_details.duration_months != null && (
              <div>
                <dt>Duration</dt>
                <dd>{order.plan_details.duration_months} month{Number(order.plan_details.duration_months) !== 1 ? 's' : ''}</dd>
              </div>
            )}
            <div><dt>Total</dt><dd>Rs. {order.amount}</dd></div>
          </dl>
        </section>
        <section>
          <h4>Payment</h4>
          <dl>
            <div><dt>Bank</dt><dd>{order.bank_account_details?.bank_name_display || 'N/A'}</dd></div>
            <div><dt>Transaction ID</dt><dd>{order.transaction_id || '—'}</dd></div>
            <div>
              <dt>Payment proof</dt>
              <dd>
                {order.payment_proof_url ? (
                  <a href={order.payment_proof_url} target="_blank" rel="noopener noreferrer">
                    View screenshot <ArrowUpRight aria-hidden="true" size={14} />
                  </a>
                ) : 'Unavailable'}
              </dd>
            </div>
          </dl>
        </section>
      </div>
      {order.admin_notes && <p className="support-order__note"><strong>Note from the team</strong>{' '}{order.admin_notes}</p>}
    </article>
  );
}

export default function TrackOrder() {
  const [searchType, setSearchType] = useState('id');
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const byId = searchType === 'id';

  async function search(event) {
    event.preventDefault();
    const value = searchValue.trim();
    setOrders([]);
    setError('');

    if (!value) {
      setError(byId ? 'Enter your order ID.' : 'Enter your checkout email.');
      return;
    }
    if (byId && !/^\d+$/.test(value)) {
      setError('Enter a numeric order ID.');
      return;
    }

    setLoading(true);
    try {
      const data = await (byId ? trackOrderById(value) : trackOrdersByEmail(value));
      const results = Array.isArray(data) ? data : data ? [data] : [];
      setOrders(results);
      if (!results.length) setError(notFoundMessage);
    } catch (failure) {
      const isMissingOrder = /not found|no orders?/i.test(failure.message);
      setError(isMissingOrder ? notFoundMessage : 'We couldn’t check your order right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function changeSearchType(type) {
    setSearchType(type);
    setError('');
    setOrders([]);
  }

  return (
    <div className="support-storefront">
      <div className="support-storefront__intro">
        <div className="support-storefront__lead">
          <h1>Track your order</h1>
          <p>Check payment and delivery status with your order ID or the email you used at checkout.</p>
          <div className="support-storefront__alternatives">
            <Link to="/contact">Contact support <ArrowUpRight aria-hidden="true" size={17} /></Link>
          </div>
        </div>

        <form className="support-storefront__panel support-tracking" onSubmit={search} aria-busy={loading}>
          <div className="support-tracking__modes" role="group" aria-label="Search by">
            <button
              type="button"
              aria-pressed={byId}
              onClick={() => changeSearchType('id')}
              disabled={loading}
            >
              Order ID
            </button>
            <button
              type="button"
              aria-pressed={!byId}
              onClick={() => changeSearchType('email')}
              disabled={loading}
            >
              Email
            </button>
          </div>
          <label htmlFor="order-search">{byId ? 'Order ID' : 'Checkout email'}</label>
          <input
            id="order-search"
            type={byId ? 'text' : 'email'}
            inputMode={byId ? 'numeric' : 'email'}
            autoComplete={byId ? 'off' : 'email'}
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder={byId ? 'e.g. 123' : 'Email used at checkout'}
            disabled={loading}
          />
          {error && <p className="support-storefront__error" role="alert">{error}</p>}
          <button className="support-storefront__primary" type="submit" disabled={loading}>
            <Search size={17} aria-hidden="true" /> {loading ? 'Searching…' : 'Find my order'}
          </button>
        </form>
      </div>
      {orders.length > 0 && (
        <section className="support-order-results" aria-labelledby="support-order-results-title">
          <h2 id="support-order-results-title" role="status">
            {orders.length === 1 ? 'Your order' : 'Your orders (' + orders.length + ')'}
          </h2>
          {orders.map((order) => <OrderDetails key={order.id} order={order} />)}
        </section>
      )}
    </div>
  );
}
