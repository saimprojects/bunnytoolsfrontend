export function productOptions(listing) {
  if (!listing?.variants?.length) return [];
  const base = { ...listing, id: null, label: listing.base_option_label || listing.title };
  return [base, ...listing.variants];
}

export function selectedOffer(listing, variantId) {
  if (!listing) return null;
  const variant = listing.variants?.find((item) => item.id === variantId);
  if (!variant) return { ...listing, variantLabel: listing.variants?.length ? listing.base_option_label : '' };
  return {
    ...listing,
    ...variant,
    id: listing.id,
    variantId: variant.id,
    variantLabel: variant.label,
    description: variant.description || listing.description,
    warranty_info: variant.warranty_info || '',
  };
}

export function updateOffer(listing, variantId, availability) {
  if (variantId == null) return { ...listing, ...availability };
  const variants = listing.variants.map((item) =>
    item.id === variantId ? { ...item, ...availability } : item);
  return { ...listing, variants };
}

export function whatsappOrderUrl(number, product, price, pageUrl) {
  const digits = number?.replace(/\D/g, '');
  if (!digits || !product.can_purchase || !price) return null;
  const message = [
    'Hi Bunny Tools! I’d like to order ' + product.title,
    product.variantLabel && 'Option: ' + product.variantLabel,
    'Total: ' + price,
    pageUrl,
  ].filter(Boolean).join('\n');
  return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
}
