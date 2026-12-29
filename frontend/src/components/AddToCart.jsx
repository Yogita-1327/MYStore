
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context';

export default function AddToCart({ product }) {
  const { user, cart, setQuantity, notify } = useStore();

  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  const add = async () => {
    if (!user) {
      notify(
        'Sign in required',
        'Please sign in to add products to your cart.',
        'error'
      );

      navigate('/login');
      return;
    }

    if (adding) return;

    const current =
      cart.find(item => item.id === product.id)?.quantity || 0;

    if (current >= product.stock) {
      notify(
        'Stock limit reached',
        'You cannot add more units of this product.',
        'error'
      );
      return;
    }

    try {
      setAdding(true);

      await setQuantity(product.id, current + 1);

      notify(
        'Added to cart!',
        `${product.name} has been added to your cart.`,
        'success'
      );

    } catch (error) {
      notify(
        'Unable to add product',
        error.message || 'Please try again.',
        'error'
      );

    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="add">
      <button
        className="buy"
        onClick={add}
        disabled={product.stock === 0 || adding}
      >
        {product.stock === 0
          ? 'Out of stock'
          : adding
            ? 'Adding...'
            : 'Add to Cart'}
      </button>
    </div>
  );
}
