
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api';

const getStatusClass = (status) => {
  const value = String(status || '').toLowerCase();

  if (['delivered', 'completed'].includes(value)) return 'delivered';
  if (['cancelled', 'canceled', 'failed'].includes(value)) return 'cancelled';
  if (['shipped', 'dispatched'].includes(value)) return 'shipped';
  if (['processing', 'confirmed'].includes(value)) return 'processing';

  return 'pending';
};

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    let active = true;

    api('/orders')
      .then(data => {
        if (active) setOrders(Array.isArray(data) ? data : data.orders || []);
      })
      .catch(e => {
        if (active) setError(e.message || 'Unable to load your orders.');
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <main className="orders-page">
        <div className="orders-error">
          <h2>Unable to load orders</h2>
          <p>{error}</p>
          <Link to="/">Return to Home</Link>
        </div>
      </main>
    );
  }

  if (!orders) {
    return (
      <main className="orders-page">
        <p className="orders-loading">Loading your orders...</p>
      </main>
    );
  }

  if (!orders.length) {
    return (
      <main className="orders-page">
        <div className="empty-orders">
          <div className="empty-orders-icon">📦</div>
          <h1>No orders yet</h1>
          <p>Your placed orders will appear here.</p>
          <Link to="/" className="orders-shop-button">
            Start Shopping →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="orders-page">

      <header className="orders-heading">
        <div>
          <span className="orders-eyebrow">MY ACCOUNT</span>
          <h1>My Orders</h1>
          <p>Track and review your recent purchases.</p>
        </div>

        <span className="orders-count">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'}
        </span>
      </header>

      <section className="orders-list">

        {orders.map(order => {
          const isExpanded = expandedOrder === order.id;
          const statusClass = getStatusClass(order.status);

          return (
            <article className="order-card" key={order.id}>

              <div className="order-card-header">

                <div className="order-number">
                  <span>ORDER ID</span>
                  <strong>#{order.id}</strong>
                </div>

                <div className="order-date">
                  <span>ORDER DATE</span>
                  <strong>
                    {new Date(order.created_at).toLocaleDateString(
                      'en-IN',
                      {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      }
                    )}
                  </strong>
                </div>

                <span className={`order-status ${statusClass}`}>
                  {order.status || 'Pending'}
                </span>

                <div className="order-total">
                  <span>ORDER TOTAL</span>
                  <strong>{money(order.total)}</strong>
                </div>

              </div>

              <div className="order-card-body">

                <div className="order-items-preview">
                  {(order.items || []).slice(0, 3).map((item, index) => (
                    <div className="order-item" key={item.id || index}>
                      <div>
                        <strong>{item.name}</strong>
                        <span>Quantity: {item.quantity}</span>
                      </div>

                      {item.price != null && (
                        <strong>
                          {money(Number(item.price) * Number(item.quantity))}
                        </strong>
                      )}
                    </div>
                  ))}

                  {order.items?.length > 3 && (
                    <p className="more-order-items">
                      +{order.items.length - 3} more products
                    </p>
                  )}
                </div>

                <button
                  className="view-order-button"
                  onClick={() =>
                    setExpandedOrder(isExpanded ? null : order.id)
                  }
                  aria-expanded={isExpanded}
                >
                  {isExpanded ? 'Hide Details −' : 'View Details +'}
                </button>

              </div>

              {isExpanded && (
                <div className="order-expanded-details">

                  <h3>Order Details</h3>

                  <div className="order-full-items">
                    {(order.items || []).map((item, index) => (
                      <div className="order-full-item" key={item.id || index}>
                        <span>{item.name}</span>
                        <span>× {item.quantity}</span>
                        {item.price != null && (
                          <strong>
                            {money(Number(item.price) * Number(item.quantity))}
                          </strong>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="order-delivery-address">
                    <strong>Delivery Address</strong>
                    <p>{order.address || 'Address not available'}</p>
                  </div>

                  <div className="order-final-total">
                    <span>Total Paid / Payable</span>
                    <strong>{money(order.total)}</strong>
                  </div>

                </div>
              )}

            </article>
          );
        })}

      </section>

      <div className="orders-bottom-link">
        <Link to="/">← Continue Shopping</Link>
      </div>

    </main>
  );
}
