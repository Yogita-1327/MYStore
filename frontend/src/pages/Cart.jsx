
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useStore } from '../context';

const FALLBACK_IMAGE = '/images/no-image.svg';

export default function Cart() {
  const { cart, setQuantity, removeItem, loadCart } = useStore();

  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + Number(item.quantity),
    0
  );

  const handleQuantity = async (id, quantity) => {
    setError('');

    try {
      await setQuantity(id, quantity);
    } catch (e) {
      setError(e.message || 'Unable to update quantity.');
    }
  };

  const handleRemove = async (id) => {
    setError('');

    try {
      await removeItem(id);
    } catch (e) {
      setError(e.message || 'Unable to remove product.');
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();

    if (address.trim().length < 10) {
      setError('Please enter a complete delivery address.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      await api('/orders', {
        method: 'POST',
        body: { address: address.trim() }
      });

      await loadCart();
      navigate('/orders');
    } catch (e) {
      setError(e.message || 'Unable to place your order. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // EMPTY CART
  if (!cart.length) {
    return (
      <main className="cart-page">
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h1>Your cart is empty</h1>
          <p>You haven't added anything to your shopping cart yet.</p>
          <Link to="/" className="continue-shopping-button">
            Explore Products →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">

      <div className="cart-heading">
        <div>
          <h1>Shopping Cart</h1>
          <p>Review your items before placing your order.</p>
        </div>

        <span className="cart-item-count">
          {totalItems} {totalItems === 1 ? 'item' : 'items'}
        </span>
      </div>

      {error && (
        <div className="cart-error" role="alert">
          {error}
        </div>
      )}

      <div className="cart-layout">

        {/* CART PRODUCTS */}
        <section className="cart-products">

          <div className="cart-section-heading">
            <h2>Your Items</h2>
            <span>{cart.length} products</span>
          </div>

          {cart.map(item => (
            <article className="cart-product" key={item.id}>

              <Link
                to={`/product/${item.id}`}
                className="cart-product-image"
              >
                <img
                  src={item.image_url || FALLBACK_IMAGE}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
              </Link>

              <div className="cart-product-info">

                <Link
                  to={`/product/${item.id}`}
                  className="cart-product-name"
                >
                  {item.name}
                </Link>

                {item.category && (
                  <span className="cart-product-category">
                    {item.category}
                  </span>
                )}

                <strong>{money(item.price)}</strong>

                <button
                  className="remove-cart-item"
                  onClick={() => handleRemove(item.id)}
                  disabled={busy}
                >
                  Remove
                </button>

              </div>

              <div className="cart-product-right">

                <div className="cart-quantity">

                  <button
                    onClick={() =>
                      handleQuantity(item.id, item.quantity - 1)
                    }
                    disabled={busy || item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() =>
                      handleQuantity(item.id, item.quantity + 1)
                    }
                    disabled={busy}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>

                </div>

                <strong className="cart-line-total">
                  {money(Number(item.price) * Number(item.quantity))}
                </strong>

              </div>

            </article>
          ))}

          <Link to="/" className="back-to-shopping">
            ← Continue Shopping
          </Link>

        </section>

        {/* ORDER SUMMARY AND CHECKOUT */}
        <aside className="cart-summary">

          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Products</span>
            <span>{totalItems}</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{money(subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>Calculated by store</span>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Order subtotal</span>
            <strong>{money(subtotal)}</strong>
          </div>

          <form onSubmit={placeOrder}>

            <h3>Delivery Details</h3>

            <label htmlFor="delivery-address">
              Delivery Address
            </label>

            <textarea
              id="delivery-address"
              rows={5}
              required
              minLength={10}
              maxLength={500}
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Enter your house number, street, city, state and PIN code..."
              disabled={busy}
            />

            <div className="payment-method">
              <span>Payment Method</span>
              <strong>Cash on Delivery</strong>
            </div>

            <button
              type="submit"
              className="checkout-button"
              disabled={busy}
            >
              {busy ? 'Placing Order...' : 'Place Order →'}
            </button>

            <p className="checkout-note">
              Please verify your delivery address before placing your order.
            </p>

          </form>

        </aside>

      </div>

    </main>
  );
}

