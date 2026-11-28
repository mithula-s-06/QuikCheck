import { useRef, useState } from 'react';

export const PRODUCTS = [
  {
    id: 'baking-tray',
    name: 'Baking tray',
    priceCents: 900,
  },
  {
    id: 'desk-lamp',
    name: 'Desk Lamp',
    priceCents: 2000,
  },
];

export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function generateOrderReference() {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `QC-${randomPart}`;
}

function ProductIcon({ productId }) {
  if (productId === 'baking-tray') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="18" height="10" rx="2" />
        <path d="M7 7V5m10 2V5" />
        <path d="M6 11h12" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18h6" />
      <path d="M12 18v-5" />
      <path d="M8 13l3-7h4l3 7H8z" />
      <path d="M7 21h10" />
    </svg>
  );
}

export default function App() {
  const [quantities, setQuantities] = useState({});
  const [quantityInputs, setQuantityInputs] = useState({});
  const [customerName, setCustomerName] = useState('');
  const [errors, setErrors] = useState([]);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Synchronous guard so rapid double-clicks before re-render cannot submit twice.
  const orderSubmittedRef = useRef(false);

  const isLocked = confirmedOrder !== null;

  const cartItems = PRODUCTS.filter((product) => (quantities[product.id] ?? 0) > 0).map(
    (product) => {
      const quantity = quantities[product.id];
      return {
        ...product,
        quantity,
        lineTotalCents: product.priceCents * quantity,
      };
    }
  );

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const orderTotalCents = cartItems.reduce(
    (sum, item) => sum + item.lineTotalCents,
    0
  );

  function addItem(productId) {
    if (isLocked) return;
    setErrors([]);
    const nextQty = (quantities[productId] ?? 0) + 1;
    setQuantities((prev) => ({ ...prev, [productId]: nextQty }));
    setQuantityInputs((prev) => ({ ...prev, [productId]: String(nextQty) }));
  }

  function updateQuantity(productId, nextQty) {
    if (isLocked) return;
    setErrors([]);
    if (nextQty <= 0) {
      removeItem(productId);
      return;
    }
    setQuantities((prev) => ({ ...prev, [productId]: nextQty }));
    setQuantityInputs((prev) => ({ ...prev, [productId]: String(nextQty) }));
  }

  function handleQuantityInputChange(productId, rawValue) {
    if (isLocked) return;
    setErrors([]);
    setQuantityInputs((prev) => ({ ...prev, [productId]: rawValue }));

    if (/^\d+$/.test(rawValue)) {
      const parsed = Number.parseInt(rawValue, 10);
      if (parsed >= 1) {
        setQuantities((prev) => ({ ...prev, [productId]: parsed }));
      }
    }
  }

  function handleQuantityInputBlur(productId) {
    if (isLocked) return;
    const rawValue = quantityInputs[productId] ?? '';
    const parsed = Number.parseInt(rawValue, 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      const fallbackQty = quantities[productId] ?? 1;
      setQuantityInputs((prev) => ({ ...prev, [productId]: String(fallbackQty) }));
    } else {
      setQuantityInputs((prev) => ({ ...prev, [productId]: String(parsed) }));
    }
  }

  function removeItem(productId) {
    if (isLocked) return;
    setErrors([]);
    setQuantities((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    setQuantityInputs((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (orderSubmittedRef.current || confirmedOrder !== null) {
      return;
    }

    const validationErrors = [];
    if (cartItems.length === 0) {
      validationErrors.push('Your cart is empty. Add at least one item before placing an order.');
    }
    if (!customerName.trim()) {
      validationErrors.push('Customer name is required.');
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    orderSubmittedRef.current = true;
    setErrors([]);
    setConfirmedOrder({
      reference: generateOrderReference(),
      customerName: customerName.trim(),
      items: cartItems,
      totalCents: orderTotalCents,
    });
  }

  function handleResetOrder() {
    orderSubmittedRef.current = false;
    setQuantities({});
    setQuantityInputs({});
    setCustomerName('');
    setErrors([]);
    setConfirmedOrder(null);
  }

  const hasNameError = errors.some((msg) => msg.toLowerCase().includes('name'));

  return (
    <main className="page">
      <div className="layout">
        <section className="card" aria-labelledby="products-heading">
          <div className="card-header">
            <h2 id="products-heading">Products</h2>
          </div>
          <div className="product-list">
            {PRODUCTS.map((product) => {
              const inCartQty = quantities[product.id] ?? 0;
              return (
                <div
                  key={product.id}
                  className="product-row"
                  data-testid={`product-${product.id}`}
                >
                  <div className="product-left">
                    <span className="product-thumb">
                      <ProductIcon productId={product.id} />
                    </span>
                    <div className="product-info">
                      <span className="product-name">{product.name}</span>
                      <div className="product-meta">
                        <span className="product-price">{formatCents(product.priceCents)}</span>
                        {inCartQty > 0 && (
                          <span className="in-cart-badge">{inCartQty} in cart</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-add"
                    disabled={isLocked}
                    onClick={() => addItem(product.id)}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    + Add to Cart
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card" aria-labelledby="checkout-heading">
          <div className="card-header">
            <h2 id="checkout-heading">Your Cart &amp; Checkout</h2>
            <span className="count-pill">
              {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {cartItems.length === 0 ? (
            <div className="cart-empty" data-testid="empty-cart-message">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 7h12l-1 13H7L6 7z" />
                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              </svg>
              <span>Your cart is empty. Add an item from the product list to begin.</span>
            </div>
          ) : (
            <div className="cart-list" data-testid="cart-items">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="cart-item"
                  data-testid={`cart-item-${item.id}`}
                >
                  <div className="cart-item-top">
                    <span className="product-name">{item.name}</span>
                    <span className="product-price">
                      {formatCents(item.priceCents)} each
                    </span>
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty-group">
                      <button
                        type="button"
                        className="btn qty-btn"
                        disabled={isLocked}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        className="qty-input"
                        disabled={isLocked}
                        value={quantityInputs[item.id] ?? String(item.quantity)}
                        onChange={(e) =>
                          handleQuantityInputChange(item.id, e.target.value)
                        }
                        onBlur={() => handleQuantityInputBlur(item.id)}
                        aria-label={`Quantity for ${item.name}`}
                      />
                      <button
                        type="button"
                        className="btn qty-btn"
                        disabled={isLocked}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                      >
                        +
                      </button>
                    </div>

                    <span
                      className="line-total"
                      data-testid={`line-total-${item.id}`}
                    >
                      Line total: {formatCents(item.lineTotalCents)}
                    </span>

                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={isLocked}
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="order-total-row">
            <span>Order Total</span>
            <span data-testid="order-total">{formatCents(orderTotalCents)}</span>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="customer-name">Customer Name *</label>
              <input
                id="customer-name"
                name="customerName"
                type="text"
                required
                disabled={isLocked}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.length > 0) setErrors([]);
                }}
                placeholder="Enter your full name"
                aria-invalid={hasNameError ? 'true' : 'false'}
              />
            </div>

            {errors.length > 0 && (
              <div className="error-box" role="alert" data-testid="validation-errors">
                <ul>
                  {errors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLocked}
            >
              {isLocked ? 'Order Placed' : 'Place Order'}
            </button>
          </form>

          {confirmedOrder && (
            <section
              className="confirmation-box"
              role="status"
              aria-live="polite"
              data-testid="order-confirmation"
            >
              <div className="confirmation-header">
                <span className="confirmation-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <h3>Order Confirmed</h3>
              </div>
              <p>
                Thank you, <strong>{confirmedOrder.customerName}</strong>! Your order has
                been received.
              </p>
              <p>
                Order Reference:{' '}
                <span className="confirmation-ref" data-testid="order-reference">
                  {confirmedOrder.reference}
                </span>
              </p>
              <ul className="confirmation-items">
                {confirmedOrder.items.map((item) => (
                  <li key={item.id}>
                    {item.name} &times; {item.quantity} &mdash;{' '}
                    {formatCents(item.lineTotalCents)}
                  </li>
                ))}
              </ul>
              <div className="confirmation-footer">
                <p>
                  Total Charged:{' '}
                  <strong>{formatCents(confirmedOrder.totalCents)}</strong>
                </p>
                <button
                  type="button"
                  className="btn"
                  onClick={handleResetOrder}
                >
                  Start New Order
                </button>
              </div>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
