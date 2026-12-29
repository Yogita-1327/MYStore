
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context';
import { api } from '../api';

export default function Header() {
  const { user, cart, logout } = useStore();
  const [text, setText] = useState('');
  const [categories, setCategories] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  const count = cart.reduce((n, item) => n + item.quantity, 0);

  useEffect(() => {
    api('/products/categories')
      .then(setCategories)
      .catch(err => console.error('Category loading error:', err));
  }, []);

  const search = (e) => {
    e.preventDefault();

    const value = text.trim();

    navigate(
      value
        ? `/?search=${encodeURIComponent(value)}`
        : '/'
    );

    setMenuOpen(false);
  };

  const openCategory = (category) => {
    navigate(`/?category=${encodeURIComponent(category)}`);
    setMenuOpen(false);
  };

  return (
    <div className="site-header">

      {/* MAIN HEADER */}
      <header className="main-header">

        <Link to="/" className="logo">
          MY<span>Store</span>
        </Link>

        <div className="delivery-info">
          <span className="delivery-small">Delivering to</span>
          <strong>India</strong>
        </div>

        <form onSubmit={search} className="search">
          <select
            aria-label="Search category"
            onChange={(e) => {
              if (e.target.value) {
                navigate(
                  `/?category=${encodeURIComponent(e.target.value)}`
                );
              }
            }}
            value=""
          >
            <option value="">All</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Search MYStore products"
            aria-label="Search products"
          />

          <button type="submit" className="search-button">
            <span>⌕</span>
          </button>
        </form>

        <div className="header-actions">

          <Link to={user ? '/orders' : '/login'} className="header-action">
            <span className="action-small">
              Hello, {user ? user.name : 'Sign in'}
            </span>
            <strong>Account & Lists</strong>
          </Link>

          <Link to="/orders" className="header-action orders-link">
            <span className="action-small">Returns</span>
            <strong>& Orders</strong>
          </Link>

          <Link to="/cart" className="cart-link">
            <span className="cart-icon">🛒</span>
            <span className="cart-count">{count}</span>
            <strong>Cart</strong>
          </Link>

        </div>
      </header>

      {/* SECONDARY NAVIGATION */}
      <nav className="secondary-nav">

        <button
          className={`all-menu-button ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
        >
          ☰ All
        </button>

        <Link to="/?sort=price_asc">Today's Deals</Link>

        {categories.slice(0, 6).map(category => (
          <button
            key={category}
            onClick={() => openCategory(category)}
            className="nav-category"
          >
            {category}
          </button>
        ))}

        <Link to="/orders">Customer Orders</Link>

        {user?.role === 'admin' && (
          <Link to="/admin">Admin Dashboard</Link>
        )}

        {user && (
          <button
            className="nav-logout"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Sign out
          </button>
        )}

      </nav>

      {/* DEPARTMENT MEGA MENU */}
      {menuOpen && (
        <>
          <div
            className="menu-overlay"
            onClick={() => setMenuOpen(false)}
          />

          <div className="mega-menu">

            <div className="mega-menu-heading">
              <h3>Shop by Department</h3>
              <button onClick={() => setMenuOpen(false)}>
                ✕
              </button>
            </div>

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="mega-all"
            >
              Browse All Products →
            </Link>

            {categories.map(category => (
              <button
                key={category}
                className="mega-category"
                onClick={() => openCategory(category)}
              >
                <span>{category}</span>
                <span>›</span>
              </button>
            ))}

            <div className="mega-footer">
              <strong>Welcome to MYStore!</strong>
              <p>Discover products across all your favourite categories.</p>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
