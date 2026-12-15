import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, Check, ArrowRight } from 'lucide-react';
import CheckoutDialog from './CheckoutDialog';

export default function SuccessModal({ isOpen, onClose, orderData }) {
  const [copied, setCopied] = useState(false);

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(String(orderData.id));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!isOpen) return null;

  return (
    <CheckoutDialog labelId="order-success-title" onClose={onClose}>
      <div className="checkout checkout-success">
        <div className="checkout-body">
          <CheckCircle2 className="mx-auto mb-3 text-purple-300" size={46} aria-hidden="true" />
          <h2 id="order-success-title">Order placed</h2>
          <p className="text-[color:var(--muted)]">We’ll activate your order after verifying payment.</p>
          <div className="checkout-panel my-5">
            {orderData?.id ? (
              <>
                <p>Order ID</p>
                <div className="flex items-center justify-center gap-2 my-1">
                  <strong className="select-all text-xl text-purple-200">#{orderData.id}</strong>
                  <button onClick={copyOrderId} className="checkout-icon" aria-label="Copy order ID">
                    {copied ? <Check size={17} /> : <Copy size={17} />}
                  </button>
                </div>
                <p aria-live="polite">{copied ? 'Order ID copied' : 'Save this ID to track your order.'}</p>
              </>
            ) : <p>Check your email for order details.</p>}
          </div>
          <Link to="/track-order" className="checkout-primary w-full">
            Track your order <ArrowRight size={17} />
          </Link>
          <button onClick={onClose} className="checkout-secondary w-full mt-3">Continue shopping</button>
          {orderData?.customer_email && (
            <p className="pt-4 text-xs text-[color:var(--muted)]">Confirmation sent to {orderData.customer_email}</p>
          )}
        </div>
      </div>
    </CheckoutDialog>
  );
}
