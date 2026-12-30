
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../context';
import { api } from '../api';

export default function Header() {
  const { user, cart, logout } = useStore();

  const [text, setText] = useState('');
  const [categories, setCategories] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const count = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  useEffect(() => {
    api('/products/categories')
      .then(data => {
        setCategories(
          Array.isArray(data) ? data : data.categories || []
        );
      })
      .catch(err => console.error('Category loading error:', err));
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setText(new URLSearchParams(location.search).get('search') || '');
  }, [location.pathname, location.search]);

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

  const signOut = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <div className="site-header">

      {/* TOP HEADER */}
      <header className="main-header">

        <Link to="/" className="logo" aria-label="MYStore home">
          <span className="logo-my">MY</span>
          <span className="logo-store">Store</span>
          <span className="logo-dot">.</span>
        </Link>

        <div className="delivery-info">
          <span className="delivery-small">Delivering to</span>
          <strong>India</strong>
        </div>

        {/* SEARCH */}
        <form onSubmit={search} className="search">

          <select
            aria-label="Choose category"
            defaultValue=""
            onChange={e => {
              if (e.target.value) openCategory(e.target.value);
            }}
          >
            <option value="">All</option>

            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="search"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Search for products, brands and more..."
            aria-label="Search products"
          />

          <button type="submit" className="search-button" aria-label="Search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
          </button>

        </form>

        {/* HEADER ACTIONS */}
        <div className="header-actions">

          <Link
            to={user ? '/orders' : '/login'}
            className="header-action"
          >
            <span className="action-small">
              Hello, {user ? user.name : 'Sign in'}
            </span>
            <strong>{user ? 'My Account' : 'Account & Lists'}</strong>
          </Link>

          <Link to="/orders" className="header-action orders-link">
            <span className="action-small">Track your</span>
            <strong>Orders</strong>
          </Link>

          <Link to="/cart" className="cart-link">
            <span className="cart-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 3h2l2.5 12h11L21 7H5" />
                <circle cx="9" cy="19" r="1.5" />
                <circle cx="17" cy="19" r="1.5" />
              </svg>
              {count > 0 && (
                <span className="cart-count">{count}</span>
              )}
            </span>
            <strong>Cart</strong>
          </Link>

        </div>

      </header>

      {/* SECONDARY NAVIGATION */}
      <nav className="secondary-nav">

        <button
          className={`all-menu-button ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(open => !open)}
          aria-expanded={menuOpen}
          aria-label="Toggle department menu"
        >
          <span>☰</span> All Categories
        </button>

        <Link to="/?sort=price_asc">Today's Deals</Link>

        <Link to="/">Home</Link>

        {categories.slice(0, 5).map(category => (
          <button
            key={category}
            onClick={() => openCategory(category)}
            className="nav-category"
          >
            {category}
          </button>
        ))}

        <Link to="/orders">My Orders</Link>

        {user?.role === 'admin' && (
          <Link to="/admin">Admin Dashboard</Link>
        )}

        {user && (
          <button className="nav-logout" onClick={signOut}>
            Sign Out
          </button>
        )}

      </nav>

      {/* DEPARTMENT MENU */}
      {menuOpen && (
        <>
          <div
            className="menu-overlay"
            onClick={() => setMenuOpen(false)}
          />

          <aside className="mega-menu">

            <div className="mega-menu-heading">
              <div>
                <span>MYStore COLLECTIONS</span>
                <h3>Shop by Department</h3>
              </div>

              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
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
              <p>Discover something you will love.</p>
            </div>

          </aside>
        </>
      )}

    </div>
  );
}
