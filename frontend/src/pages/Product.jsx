import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, money } from '../api';
import AddToCart from '../components/AddToCart';

export default function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/products/${id}`).then(setProduct).catch((e) => setError(e.message)); }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!product) return <p>Loading...</p>;
  return (
    <div className="detail">
      <img src={product.image_url || '/images/no-image.svg'} alt={product.name} />
      <div>
        <h1>{product.name}</h1>
        <p>{product.category}</p>
        <h2>{money(product.price)}</h2>
        <p>{product.description}</p>
        <p>{product.stock > 0 ? `In stock: ${product.stock}` : 'Out of stock'}</p>
        <AddToCart product={product} />
      </div>
    </div>
  );
}
