import test from 'node:test';
import assert from 'node:assert/strict';
import { productOptions, selectedOffer, updateOffer, whatsappOrderUrl } from '../src/components/products/variantSelection.js';

const listing = {
  id: 22, title: 'Design & Video', description: 'General details', price: '100.00',
  base_option_label: 'One month', can_purchase: true,
  variants: [
    { id: 17, label: 'Annual', price: '900.00', description: 'Annual details', can_purchase: true },
    { id: 18, label: 'Weekend', price: '30.00', description: '', can_purchase: false },
  ],
};

test('variant selection retains the parent id, base offer and individual description', () => {
  assert.deepEqual(productOptions(listing).map((item) => item.label), ['One month', 'Annual', 'Weekend']);
  const chosen = selectedOffer(listing, 17);
  assert.equal(chosen.id, 22);
  assert.equal(chosen.variantId, 17);
  assert.equal(chosen.description, 'Annual details');
  assert.equal(selectedOffer(listing, 18).description, listing.description);
  const updated = updateOffer(listing, 17, { price: '950.00', stock_count: 7 });
  assert.equal(selectedOffer(updated, 17).price, '950.00');
  assert.equal(selectedOffer(updated, 18).price, '30.00');
  assert.equal(selectedOffer(updated, null).price, '100.00');
});

test('WhatsApp encodes the option, price and link and blocks unavailable orders', () => {
  const page = 'https://example.test/product/22?variant=17';
  const active = selectedOffer(listing, 17);
  const url = new URL(whatsappOrderUrl('+92 300', active, 'Rs. 900', page));
  assert.equal(url.pathname, '/92300');
  const message = url.searchParams.get('text');
  for (const value of [listing.title, 'Annual', 'Rs. 900', page]) assert.ok(message.includes(value));
  assert.equal(whatsappOrderUrl('+92300', selectedOffer(listing, 18), 'Rs. 30', page), null);
  assert.equal(whatsappOrderUrl(null, active, 'Rs. 900', page), null);
});

test('ordinary products do not require a selector or variant id', () => {
  const simple = { ...listing, variants: [] };
  assert.deepEqual(productOptions(simple), []);
  assert.equal(selectedOffer(simple, null).variantId, undefined);
  assert.equal(selectedOffer(simple, null).variantLabel, '');
});
