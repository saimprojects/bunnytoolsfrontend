import { useState, useEffect } from 'react';
import {
  X, Building2, CreditCard, Upload, AlertCircle, ChevronRight, ChevronLeft,
  User, Mail, Phone, Check, Edit2, LoaderCircle,
} from 'lucide-react';
import { createOrder } from '../../api/api';
import { formatProductPrice } from '../products/productAvailability';
import CheckoutDialog from './CheckoutDialog';

const steps = ['Bank', 'Payment', 'Details', 'Confirm'];
const titles = ['Choose a payment method', 'Add payment proof', 'Your contact details', 'Review your order'];

function Field({ icon, name, label, error, ...props }) {
  return (
    <div>
      <label htmlFor={name} className="checkout-label">{label}</label>
      <div className="checkout-input">
        {icon}
        <input
          {...props}
          id={name}
          name={name}
          aria-required="true"
          aria-invalid={!!error}
          aria-describedby={error ? name + '-error' : undefined}
        />
      </div>
      {error && <p id={name + '-error'} className="checkout-error" role="alert">{error}</p>}
    </div>
  );
}

function Summary({ title, onEdit, children, busy }) {
  return (
    <section className="checkout-panel">
      <div className="flex items-center justify-between gap-3 mb-1">
        <h4>{title}</h4>
        <button className="checkout-edit" onClick={onEdit} disabled={busy} aria-label={'Edit ' + title}>
          <Edit2 size={13} aria-hidden="true" /> Edit
        </button>
      </div>
      {children}
    </section>
  );
}

const OrderModal = ({ isOpen, onClose, product, selectedPlan, bankAccounts, onSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedBank, setSelectedBank] = useState('');
  const [formData, setFormData] = useState({
    transaction_id: '',
    payment_proof: null,
    customer_name: '',
    customer_email: '',
    customer_phone: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [touchStart, setTouchStart] = useState(null);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1);
      setSelectedBank('');
      setFormData({
        transaction_id: '',
        payment_proof: null,
        customer_name: '',
        customer_email: '',
        customer_phone: '',
      });
      setErrors({});
      setPreviewUrl(null);
    }
  }, [isOpen]);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const selectFile = (file) => {
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, payment_proof: 'File size must be less than 10MB' }));
        return;
      }

      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, payment_proof: 'Please upload an image file' }));
        return;
      }

      setFormData(prev => ({ ...prev, payment_proof: file }));
      setPreviewUrl(URL.createObjectURL(file));
      if (errors.payment_proof) {
        setErrors(prev => ({ ...prev, payment_proof: '' }));
      }
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!selectedBank) {
        newErrors.bank_account = 'Please select a payment method';
      }
    }

    if (step === 2) {
      if (!formData.transaction_id.trim()) {
        newErrors.transaction_id = 'Transaction ID is required';
      }
      if (!formData.payment_proof) {
        newErrors.payment_proof = 'Payment screenshot is required';
      }
    }

    if (step === 3) {
      if (!formData.customer_name.trim()) {
        newErrors.customer_name = 'Name is required';
      }
      if (!formData.customer_email.trim()) {
        newErrors.customer_email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.customer_email)) {
        newErrors.customer_email = 'Invalid email format';
      }
      if (!formData.customer_phone.trim()) {
        newErrors.customer_phone = 'Phone number is required';
      } else if (!/^[0-9+\-\s]{10,15}$/.test(formData.customer_phone)) {
        newErrors.customer_phone = 'Invalid phone number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setErrors({});
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = new FormData();
      orderData.append('customer_name', formData.customer_name);
      orderData.append('customer_email', formData.customer_email);
      orderData.append('customer_phone', formData.customer_phone);
      orderData.append('customer_address', 'Not provided');
      orderData.append('product', product.id);
      if (product.variantId != null) orderData.append('variant', product.variantId);
      if (selectedPlan) {
        orderData.append('plan', selectedPlan.id);
      }
      orderData.append('amount', selectedPlan?.price || product.price);
      orderData.append('bank_account', selectedBank);
      orderData.append('transaction_id', formData.transaction_id);
      orderData.append('payment_proof', formData.payment_proof);

      const response = await createOrder(orderData);
      onSuccess(response);
      onClose();

    } catch (error) {
      setErrors({ submit: error.message || 'The order could not be placed. Please contact support.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Swipe handling for mobile
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStart == null || isSubmitting) return;

    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;

    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentStep < steps.length) {
        handleNext();
      } else if (diff < 0 && currentStep > 1) {
        handleBack();
      }
    }

    setTouchStart(null);
  };

  if (!isOpen) return null;

  const selectedBankDetails = bankAccounts.find(bank => String(bank.id) === selectedBank);
  const editStep = step => {
    setErrors({});
    setCurrentStep(step);
  };
  const field = (name) => ({
    name, value: formData[name], error: errors[name], onChange: handleInputChange,
  });
  const total = formatProductPrice(selectedPlan?.price || product.price);

  return (
    <CheckoutDialog labelId="checkout-title" onClose={onClose} busy={isSubmitting}>
      <div className="checkout" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <header className="checkout-header">
          <div className="flex items-center justify-between gap-3">
            <h2 id="checkout-title">Checkout</h2>
            <button className="checkout-icon" onClick={onClose} disabled={isSubmitting} aria-label="Close checkout">
              <X size={18} />
            </button>
          </div>
          <div className="checkout-product">
            <span>{product.title}{product.variantLabel && ' · ' + product.variantLabel}{selectedPlan && ' · ' + selectedPlan.title}</span>
            <strong>{total}</strong>
          </div>
          <ol className="checkout-steps" aria-label="Checkout progress">
            {steps.map((label, index) => {
              const step = index + 1;
              const completed = step < currentStep;
              return (
                <li key={label} className={completed ? 'is-complete' : undefined}>
                  <button
                    onClick={() => editStep(step)}
                    disabled={!completed || isSubmitting}
                    aria-current={step === currentStep ? 'step' : undefined}
                  >
                    <span>{completed ? <Check size={14} aria-label="Completed" /> : step}</span>
                    {label}
                  </button>
                </li>
              );
            })}
          </ol>
        </header>

        <div className="checkout-body" key={currentStep}>
          <h3 aria-live="polite">{titles[currentStep - 1]}</h3>
          {currentStep === 1 && (
            <div className="space-y-3" role="radiogroup" aria-label="Payment method">
              {!bankAccounts.length && (
                <p className="checkout-note">No payment methods available. Please contact support or try again later.</p>
              )}
              {bankAccounts.map(bank => (
                <label className="checkout-bank" key={bank.id}>
                  <span className="checkout-bank-icon"><Building2 size={21} aria-hidden="true" /></span>
                  <span className="checkout-bank-info">
                    <strong>{bank.bank_name_display || bank.bank_name}</strong>
                    <span>{bank.account_title}</span>
                    <span className="checkout-number"><span>Account</span> {bank.account_number}</span>
                    {bank.iban && <span className="checkout-number"><span>IBAN</span> {bank.iban}</span>}
                  </span>
                  <input
                    type="radio"
                    name="bank_account"
                    value={bank.id}
                    checked={selectedBank === String(bank.id)}
                    onChange={event => {
                      setSelectedBank(event.target.value);
                      setErrors({});
                    }}
                  />
                </label>
              ))}
              {errors.bank_account && <p className="checkout-error" role="alert">{errors.bank_account}</p>}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              {selectedBankDetails && (
                <div className="checkout-panel">
                  <h4>{selectedBankDetails.bank_name_display || selectedBankDetails.bank_name}</h4>
                  <p>{selectedBankDetails.account_title} · {selectedBankDetails.account_number}</p>
                </div>
              )}
              <Field {...field('transaction_id')} icon={<CreditCard size={18} aria-hidden="true" />} type="text"
                label="Transaction ID or reference number" placeholder="e.g. TRX123456789" />
              <div>
                <p className="checkout-label">Payment screenshot</p>
                {previewUrl ? (
                  <div className="checkout-preview">
                    <img src={previewUrl} alt="Payment proof" />
                    <button
                      className="checkout-icon"
                      aria-label="Remove payment screenshot"
                      onClick={() => {
                        setPreviewUrl(null);
                        setFormData(prev => ({ ...prev, payment_proof: null }));
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <label
                    className="checkout-upload"
                    onDragOver={event => event.preventDefault()}
                    onDrop={event => {
                      event.preventDefault();
                      selectFile(event.dataTransfer.files[0]);
                    }}
                  >
                    <Upload size={23} aria-hidden="true" />
                    <span><strong>Upload screenshot</strong> or drag and drop</span>
                    <small>PNG, JPG, GIF or WebP up to 10 MB</small>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={event => {
                        selectFile(event.target.files[0]);
                        event.target.value = '';
                      }}
                      className="sr-only"
                      aria-label="Upload screenshot"
                      aria-required="true"
                      aria-invalid={!!errors.payment_proof}
                    />
                  </label>
                )}
                {errors.payment_proof && <p className="checkout-error" role="alert">{errors.payment_proof}</p>}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <Field {...field('customer_name')} icon={<User size={18} aria-hidden="true" />} type="text" label="Full name"
                placeholder="Enter your full name" autoComplete="name" />
              <Field {...field('customer_email')} icon={<Mail size={18} aria-hidden="true" />} type="email" label="Email address"
                placeholder="you@example.com" autoComplete="email" />
              <Field {...field('customer_phone')} icon={<Phone size={18} aria-hidden="true" />} type="tel" label="Phone number"
                placeholder="03001234567" autoComplete="tel" />
              <p className="checkout-note">
                <AlertCircle size={17} aria-hidden="true" /> We'll send order updates to this email address.
              </p>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-3">
              <Summary title="Payment method" onEdit={() => editStep(1)} busy={isSubmitting}>
                {selectedBankDetails && (
                  <p>{selectedBankDetails.bank_name_display || selectedBankDetails.bank_name} · {selectedBankDetails.account_number}</p>
                )}
              </Summary>
              <Summary title="Payment proof" onEdit={() => editStep(2)} busy={isSubmitting}>
                <p>Transaction ID · {formData.transaction_id}</p>
                {previewUrl && <img src={previewUrl} alt="Payment proof" className="max-h-24 mt-2 rounded-lg" />}
              </Summary>
              <Summary title="Contact details" onEdit={() => editStep(3)} busy={isSubmitting}>
                <p>{formData.customer_name}</p>
                <p>{formData.customer_email}</p>
                <p>{formData.customer_phone}</p>
              </Summary>
              <p className="checkout-note">
                <AlertCircle size={17} aria-hidden="true" />
                By confirming, you agree that your details are accurate. Access starts after payment verification.
              </p>
            </div>
          )}
        </div>

        <footer className="checkout-footer">
          {errors.submit && <p className="checkout-error" role="alert">{errors.submit}</p>}
          <div className="flex items-center justify-between gap-2">
            <button className="checkout-secondary" onClick={currentStep === 1 ? onClose : handleBack} disabled={isSubmitting}>
              {currentStep === 1 ? 'Cancel' : <><ChevronLeft size={17} /> Back</>}
            </button>
            {currentStep < steps.length ? (
              <button className="checkout-primary" onClick={handleNext} disabled={currentStep === 1 && !bankAccounts.length}>
                Next <ChevronRight size={17} />
              </button>
            ) : (
              <button className="checkout-primary" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <><LoaderCircle size={17} className="animate-spin" /> Processing…</>
                  : <><Check size={17} /> Confirm order</>}
              </button>
            )}
          </div>
        </footer>
      </div>
    </CheckoutDialog>
  );
};

export default OrderModal;
