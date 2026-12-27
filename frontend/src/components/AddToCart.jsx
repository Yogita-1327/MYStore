import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context';

export default function AddToCart({ product }) {
  const { user, cart, setQuantity } = useStore();
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // hide the message after 2 seconds
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  const add = async () => {
    if (!user) return navigate('/login');
    const current = cart.find((i) => i.id === product.id)?.quantity || 0;
    try {
      await setQuantity(product.id, current + 1);
      setMessage('Added to cart');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="add">
      <button className="buy" onClick={add} disabled={product.stock === 0}>
        {product.stock === 0 ? 'Out of stock' : 'Add to Cart'}
      </button>
      <small role="status">{message}</small>
    </div>
  );
}
