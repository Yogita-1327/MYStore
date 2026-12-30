
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context';

export default function AddToCart({ product, quantity = 1 }) {
  const { user, cart, setQuantity, notify } = useStore();

  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  const stock = Number(product.stock) || 0;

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

    const current = Number(
      cart.find(item => item.id === product.id)?.quantity || 0
    );

    const requested = Number(quantity) || 1;

    if (current + requested > stock) {
      notify(
        'Stock limit reached',
        'There are not enough units available.',
        'error'
      );
      return;
    }

    try {
      setAdding(true);

      await setQuantity(product.id, current + requested);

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
    <div className="add-to-cart-wrapper">
      <button
        type="button"
        className="add-to-cart-button"
        onClick={add}
        disabled={stock <= 0 || adding}
      >
        {stock <= 0
          ? 'Out of Stock'
          : adding
            ? 'Adding...'
            : 'Add to Cart'}
      </button>
    </div>
  );
}
