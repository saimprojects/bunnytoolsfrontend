const priceFormat = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const stockFormat = new Intl.NumberFormat('en-PK');

export function formatProductPrice(price) {
  if (price == null || price === '' || !Number.isFinite(Number(price))) return null;
  return `Rs. ${priceFormat.format(Number(price))}`;
}

export function productStockLabel({ stock_count, unlimited_stock }) {
  if (unlimited_stock === true) return 'Unlimited stock';
  if (stock_count === 0) return 'Out of stock';
  if (Number.isInteger(stock_count) && stock_count > 0) return `${stockFormat.format(stock_count)} in stock`;
  return 'Stock unavailable';
}
