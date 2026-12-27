import { useEffect, useState } from 'react';
import { api, money } from '../api';

const empty = { name: '', category: '', price: '', stock: '', image_url: '', description: '' };

const labels = { name: 'Product name', category: 'Category', price: 'Price (₹)', stock: 'Stock quantity', image_url: 'Image link', description: 'Description' };

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setProducts(await api('/products'));
    setOrders(await api('/orders/all'));
  };
  const run = async (action) => {
    setError('');
    try { await action(); await load(); } catch (e) { setError(e.message); }
  };
  useEffect(() => { run(async () => {}); }, []);

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      await api(editId ? `/products/${editId}` : '/products', { method: editId ? 'PUT' : 'POST', body: form });
      setForm(empty);
      setEditId(null);
    });
  };

  return (
    <>
      <h2>{editId ? 'Edit product' : 'Add product'}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={save} className="form">
        {Object.keys(empty).map((key) => (
          <label key={key}>{labels[key]}
          <input value={form[key] ?? ''} required={['name', 'category', 'price', 'stock'].includes(key)}
            type={key === 'price' || key === 'stock' ? 'number' : 'text'} min="0" step={key === 'price' ? '0.01' : '1'}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <button className="buy">{editId ? 'Update product' : 'Add product'}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
      </form>

      <h2>Products</h2>
      {products.map((p) => (
        <div key={p.id} className="row">
          <img src={p.image_url || '/images/no-image.svg'} alt="" />
          <span className="grow">{p.name} · {money(p.price)} · stock {p.stock}</span>
          <button onClick={() => { setEditId(p.id); setForm(Object.fromEntries(Object.keys(empty).map((k) => [k, p[k] ?? '']))); window.scrollTo(0, 0); }}>Edit</button>
          <button onClick={() => window.confirm(`Delete ${p.name}?`) && run(() => api(`/products/${p.id}`, { method: 'DELETE' }))}>Delete</button>
        </div>
      ))}

      <h2>All orders</h2>
      {orders.map((o) => (
        <div key={o.id} className="row">
          <span className="grow">#{o.id} · {o.customer} · {money(o.total)}</span>
          <select value={o.status} onChange={(e) => run(() => api(`/orders/${o.id}`, { method: 'PATCH', body: { status: e.target.value } }))}>
            {['placed', 'shipped', 'delivered'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </>
  );
}
