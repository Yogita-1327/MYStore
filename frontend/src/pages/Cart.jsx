import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useStore } from '../context';

export default function Cart() {
  const { cart, setQuantity, removeItem, loadCart } = useStore();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const run = async (action) => {
    setError('');
    try { await action(); } catch (e) { setError(e.message); }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    await run(async () => {
      await api('/orders', { method: 'POST', body: { address } });
      await loadCart();
      navigate('/orders');
    });
    setBusy(false);
  };

  if (!cart.length) return <div className="box empty"><h2>Your cart is empty</h2><Link to="/">Continue shopping</Link></div>;
  return (
    <>
      <h2>Shopping Cart</h2>
      {error && <p className="error">{error}</p>}
      <div className="cart">
      <section>
      {cart.map((i) => (
        <div key={i.id} className="row">
          <img src={i.image_url || '/images/no-image.svg'} alt="" />
          <span className="grow">{i.name}<br /><b>{money(i.price)}</b></span>
          <button onClick={() => run(() => setQuantity(i.id, i.quantity - 1))} disabled={i.quantity <= 1} aria-label="Decrease">-</button>
          <span>{i.quantity}</span>
          <button onClick={() => run(() => setQuantity(i.id, i.quantity + 1))} aria-label="Increase">+</button>
          <button onClick={() => run(() => removeItem(i.id))}>Remove</button>
        </div>
      ))}
      </section>
      <form onSubmit={placeOrder} className="form summary">
        <h3>Total: {money(total)}</h3>
        <label htmlFor="address">Delivery address</label>
        <textarea id="address" rows={4} required minLength={10} maxLength={500} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no, street, city, PIN code" />
        <p>Payment: Cash on Delivery</p>
        <button className="buy" disabled={busy}>{busy ? 'Placing...' : 'Place Order'}</button>
      </form>
      </div>
    </>
  );
}
