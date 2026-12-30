
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, money } from '../api';
import AddToCart from '../components/AddToCart';

const PAGE_SIZE = 12;
const FALLBACK_IMAGE = '/images/no-image.svg';

const banners = [
  {
    title: 'Discover your next favourite.',
    subtitle: 'Explore electronics, fashion, home essentials and more.',
    button: 'Explore products',
    theme: 'hero-blue'
  },
  {
    title: 'Upgrade your everyday.',
    subtitle: 'Find products that make life better.',
    button: 'Shop electronics',
    theme: 'hero-orange',
    category: 'Electronics'
  },
  {
    title: 'Make your space yours.',
    subtitle: 'Discover essentials for your home.',
    button: 'Explore home',
    theme: 'hero-purple',
    category: 'Home'
  }
];

export default function Home() {
  const [params, setParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeBanner, setActiveBanner] = useState(0);

  const [minPrice, setMinPrice] = useState(
    params.get('minPrice') || ''
  );
  const [maxPrice, setMaxPrice] = useState(
    params.get('maxPrice') || ''
  );

  const query = params.toString();
  const currentPage = Number(params.get('page') || 1);

  const hasFilters = Boolean(
    params.get('search') ||
    params.get('category') ||
    params.get('minPrice') ||
    params.get('maxPrice') ||
    params.get('sort')
  );

  // Load categories
  useEffect(() => {
    let cancelled = false;

    api('/products/categories')
      .then(data => {
        if (!cancelled) {
          setCategories(
            Array.isArray(data)
              ? data
              : data.categories || []
          );
        }
      })
      .catch(err => {
        console.error('Category loading error:', err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load paginated catalogue
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError('');

      try {
        const searchParams = new URLSearchParams(query);

        searchParams.set('page', String(currentPage));
        searchParams.set('limit', String(PAGE_SIZE));

        const result = await api(
          `/products?${searchParams.toString()}`
        );

        if (cancelled) return;

        setProducts(result.products || []);
        setPagination(result.pagination || null);

      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load products.');
          setProducts([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [query, currentPage]);

  // Load homepage products
  useEffect(() => {
    let cancelled = false;

    async function loadHomepageProducts() {
      try {
        const result = await api('/products?page=1&limit=48');

        if (!cancelled) {
          setAllProducts(result.products || []);
        }
      } catch (err) {
        console.error('Homepage products error:', err);
      }
    }

    loadHomepageProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Rotate promotional banners
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBanner(current =>
        (current + 1) % banners.length
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  // Update URL filters
  const update = (key, value) => {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    next.set('page', '1');
    setParams(next);
  };

  // Price filter
  const applyPrice = () => {
    const min = minPrice.trim();
    const max = maxPrice.trim();

    if (
      (min && (!Number.isFinite(Number(min)) || Number(min) < 0)) ||
      (max && (!Number.isFinite(Number(max)) || Number(max) < 0)) ||
      (min && max && Number(min) > Number(max))
    ) {
      setError('Please enter a valid price range.');
      return;
    }

    setError('');

    const next = new URLSearchParams(params);

    min ? next.set('minPrice', min) : next.delete('minPrice');
    max ? next.set('maxPrice', max) : next.delete('maxPrice');

    next.set('page', '1');
    setParams(next);
  };

  // Clear filters
  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setError('');
    setParams(new URLSearchParams());
  };

  // Navigate to category
  const goToCategory = category => {
    setParams(
      new URLSearchParams({ category, page: '1' })
    );
  };

  // Find a usable product image for a category
  const categoryImage = category => {
    const product = allProducts.find(item =>
      item.category?.toLowerCase() === category?.toLowerCase() &&
      item.image_url
    );

    return product?.image_url || FALLBACK_IMAGE;
  };

  // Homepage sections
  const featured = useMemo(
    () => allProducts.slice(0, 8),
    [allProducts]
  );

  const popular = useMemo(
    () => [...allProducts]
      .sort(
        (a, b) => Number(b.stock || 0) - Number(a.stock || 0)
      )
      .slice(0, 8),
    [allProducts]
  );

  const banner = banners[activeBanner];

  return (
    <main className="mystore-home">

      {/* HERO BANNER */}
      {!hasFilters && (
        <>
          <section className={`hero-banner ${banner.theme}`}>
            <div className="hero-content">
              <span className="hero-tag">
                WELCOME TO MYSTORE
              </span>

              <h1>{banner.title}</h1>
              <p>{banner.subtitle}</p>

              <button
                className="hero-button"
                onClick={() => {
                  if (banner.category) {
                    goToCategory(banner.category);
                  } else {
                    document
                      .getElementById('featured-products')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                {banner.button} →
              </button>
            </div>

            <div className="hero-decoration">
              <span>MY</span>
              <strong>STORE</strong>
              <small>SHOP YOUR WAY</small>
            </div>

            <div className="hero-controls">
              {banners.map((item, index) => (
                <button
                  key={item.title}
                  className={
                    activeBanner === index ? 'active' : ''
                  }
                  onClick={() => setActiveBanner(index)}
                  aria-label={`Show banner ${index + 1}`}
                />
              ))}
            </div>
          </section>

          {/* SHOP BY CATEGORY */}
          <section className="home-section">
            <div className="section-heading">
              <div>
                <h2>Shop by category</h2>
                <p>
                  Explore our collections and find what you love.
                </p>
              </div>
            </div>

            <div className="category-grid">
              {categories.map(category => (
                <button
                  key={category}
                  className="category-card"
                  onClick={() => goToCategory(category)}
                >
                  <img
                    src={categoryImage(category)}
                    alt={`${category} collection`}
                    loading="lazy"
                    onError={event => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />

                  <strong>{category}</strong>
                  <span>Explore collection →</span>
                </button>
              ))}
            </div>
          </section>

          {/* FEATURED PRODUCTS */}
          <ProductSection
            title="Featured products"
            subtitle="Handpicked products from our catalogue."
            products={featured}
          />

          {/* POPULAR PRODUCTS */}
          <ProductSection
            title="Popular picks"
            subtitle="Discover more products worth exploring."
            products={popular}
          />
        </>
      )}

      {/* PRODUCT CATALOGUE */}
      <section
        className="home-section"
        id="featured-products"
      >
        <div className="section-heading">
          <div>
            <h2>
              {hasFilters
                ? 'Your search results'
                : 'Explore all products'}
            </h2>

            <p>
              {pagination
                ? `${pagination.totalProducts} products available`
                : 'Browse the MYStore catalogue'}
            </p>
          </div>
        </div>

        <div className="catalogue-layout">

          {/* FILTER SIDEBAR */}
          <aside className="filter-panel">
            <h3>Filters</h3>

            <label htmlFor="category">
              Category
            </label>

            <select
              id="category"
              value={params.get('category') || ''}
              onChange={event =>
                update('category', event.target.value)
              }
            >
              <option value="">All categories</option>

              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <h4>Price range</h4>

            <input
              type="number"
              min="0"
              placeholder="Minimum price"
              value={minPrice}
              onChange={event =>
                setMinPrice(event.target.value)
              }
            />

            <input
              type="number"
              min="0"
              placeholder="Maximum price"
              value={maxPrice}
              onChange={event =>
                setMaxPrice(event.target.value)
              }
            />

            <button
              className="filter-button"
              onClick={applyPrice}
            >
              Apply filters
            </button>

            <button
              className="clear-button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </aside>

          {/* PRODUCT RESULTS */}
          <div className="catalogue-content">

            <div className="catalogue-toolbar">
              <span>
                Page {currentPage}
              </span>

              <select
                aria-label="Sort products"
                value={params.get('sort') || 'newest'}
                onChange={event =>
                  update('sort', event.target.value)
                }
              >
                <option value="newest">Newest</option>
                <option value="price_asc">
                  Price: Low to High
                </option>
                <option value="price_desc">
                  Price: High to Low
                </option>
                <option value="name_asc">
                  Name: A to Z
                </option>
                <option value="name_desc">
                  Name: Z to A
                </option>
              </select>
            </div>

            {loading && (
              <p className="loading-message">
                Loading products...
              </p>
            )}

            {error && (
              <p className="error">
                {error}
              </p>
            )}

            {!loading && !error && products.length === 0 && (
              <div className="empty">
                <h3>No products found</h3>
                <p>Try changing your filters.</p>

                <button onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            )}

            {!loading && !error && products.length > 0 && (
              <div className="grid">
                {products.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {!loading &&
              pagination &&
              pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() =>
                      update('page', String(currentPage - 1))
                    }
                  >
                    ← Previous
                  </button>

                  <span>
                    {pagination.currentPage} / {pagination.totalPages}
                  </span>

                  <button
                    disabled={
                      currentPage >= pagination.totalPages
                    }
                    onClick={() =>
                      update('page', String(currentPage + 1))
                    }
                  >
                    Next →
                  </button>
                </div>
              )}
          </div>
        </div>
      </section>
    </main>
  );
}


// Reusable product card
function ProductCard({ product }) {
  return (
    <article className="card">
      <Link
        to={`/product/${product.id}`}
        className="product-card-link"
      >
        <div className="product-image-wrapper">
          <img
            src={product.image_url || FALLBACK_IMAGE}
            alt={product.name || 'Product image'}
            loading="lazy"
            onError={event => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
        </div>

        <span className="product-category">
          {product.category}
        </span>

        <h3>{product.name}</h3>

        {product.description && (
          <p className="product-description">
            {product.description.length > 100
              ? `${product.description.slice(0, 100)}...`
              : product.description}
          </p>
        )}
      </Link>

      <strong className="product-price">
        {money(product.price)}
      </strong>

      <span className="stock-info">
        {Number(product.stock) > 0
          ? 'In stock'
          : 'Out of stock'}
      </span>

      <AddToCart product={product} />
    </article>
  );
}


// Reusable horizontal product section
function ProductSection({
  title,
  subtitle,
  products
}) {
  if (!products.length) return null;

  return (
    <section className="home-section">
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="product-carousel">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </section>
  );
}

