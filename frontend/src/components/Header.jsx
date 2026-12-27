import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context';

export default function Header() {
  const { user, cart, logout } = useStore();
  const [text, setText] = useState('');
  const navigate = useNavigate();
  const count = cart.reduce((n, i) => n + i.quantity, 0);

  const search = (e) => {
    e.preventDefault();
    navigate(text.trim() ? `/?search=${encodeURIComponent(text.trim())}` : '/');
  };

  return (
    <header>
      <Link to="/" className="logo">MYStore</Link>
      <form onSubmit={search} className="search">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search products" aria-label="Search products" />
        <button>Search</button>
      </form>
      <nav>
        {user ? (
          <>
            <span>Hello, {user.name}</span>
            <Link to="/orders">Orders</Link>
            {user.role === 'admin' && <Link to="/admin">Admin</Link>}
            <button className="link" onClick={() => { logout(); navigate('/'); }}>Logout</button>
          </>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
        <Link to="/cart">Cart ({count})</Link>
      </nav>
    </header>
  );
}
