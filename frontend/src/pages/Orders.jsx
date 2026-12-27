import { useEffect, useState } from 'react';
import { api, money } from '../api';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/orders').then(setOrders).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error">{error}</p>;
  if (!orders) return <p>Loading...</p>;
  return (
    <>
      <h2>Your Orders</h2>
      {!orders.length && <p>No orders yet.</p>}
      {orders.map((o) => (
        <div key={o.id} className="box">
          <div className="order-head">
            <b>Order #{o.id}</b>
            <span>{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <span className={`badge ${o.status}`}>{o.status}</span>
            <b className="right">{money(o.total)}</b>
          </div>
          <ul>{o.items.map((i, n) => <li key={n}>{i.name} × {i.quantity}</li>)}</ul>
          <small>Deliver to: {o.address}</small>
        </div>
      ))}
    </>
  );
}
