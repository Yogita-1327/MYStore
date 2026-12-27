import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, money } from '../api';
import AddToCart from '../components/AddToCart';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const query = params.toString();

  useEffect(() => { api('/products/categories').then(setCategories).catch(() => {}); }, []);
  useEffect(() => {
    let stale = false; // ignore an older, slower response
    setError('');
    api(`/products?${query}`)
      .then((data) => !stale && setProducts(data))
      .catch((e) => !stale && setError(e.message));
    return () => { stale = true; };
  }, [query]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  return (
    <>
      <div className="filters">
        <select value={params.get('category') || ''} onChange={(e) => update('category', e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={params.get('sort') || ''} onChange={(e) => update('sort', e.target.value)} aria-label="Sort">
          <option value="">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {!products && !error && <p>Loading... (a free server can take about a minute to wake up)</p>}
      {products?.length === 0 && <p>No products found.</p>}
      <div className="grid">
        {products?.map((p) => (
          <article key={p.id} className="card">
            <Link to={`/product/${p.id}`}>
              <img src={p.image_url || '/images/no-image.svg'} alt={p.name} />
              <h3>{p.name}</h3>
            </Link>
            <strong>{money(p.price)}</strong>
            <AddToCart product={p} />
          </article>
        ))}
      </div>
    </>
  );
}
