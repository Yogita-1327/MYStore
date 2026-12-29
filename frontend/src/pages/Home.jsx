
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, money } from '../api';
import AddToCart from '../components/AddToCart';

const PAGE_SIZE = 12;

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

  // Sorting and pagination should not hide homepage.
  const hasFilters = Boolean(
    params.get('search') ||
    params.get('category') ||
    params.get('minPrice') ||
    params.get('maxPrice')
  );

  const currentPage = Math.max(
    1,
    Number(params.get('page') || 1)
  );

  // =====================================
  // LOAD CATEGORIES
  // =====================================

  useEffect(() => {
    let stale = false;

    async function loadCategories() {
      try {
        const result = await api('/products/categories');

        if (!stale) {
          setCategories(result);
        }
      } catch (err) {
        console.error('Category loading error:', err);
      }
    }

    loadCategories();

    return () => {
      stale = true;
    };
  }, []);

  // =====================================
  // LOAD CATALOGUE PRODUCTS
  // =====================================

  useEffect(() => {
    let stale = false;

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

        if (stale) return;

        setProducts(result.products || []);
        setPagination(result.pagination || null);

      } catch (err) {
        if (!stale) {
          setError(
            err.message || 'Unable to load products'
          );

          setProducts([]);
          setPagination(null);
        }
      } finally {
        if (!stale) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      stale = true;
    };
  }, [query, currentPage]);

  // =====================================
  // LOAD PRODUCTS FOR HOMEPAGE
  // =====================================

  useEffect(() => {
    let stale = false;

    async function loadHomepageProducts() {
      try {
        const result = await api(
          '/products?page=1&limit=250'
        );

        if (!stale) {
          setAllProducts(result.products || []);
        }
      } catch (err) {
        console.error(
          'Homepage product loading error:',
          err
        );
      }
    }

    loadHomepageProducts();

    return () => {
      stale = true;
    };
  }, []);

  // =====================================
  // AUTOMATIC BANNER ROTATION
  // =====================================

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBanner(current =>
        (current + 1) % banners.length
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  // =====================================
  // URL PARAMETER UPDATE
  // =====================================

  const update = (key, value) => {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    // Preserve page when clicking Next or Previous.
    if (key !== 'page') {
      next.set('page', '1');
    }

    setParams(next);
  };

  // =====================================
  // PRICE FILTER
  // =====================================

  const applyPrice = () => {
    const min = minPrice.trim();
    const max = maxPrice.trim();

    if (
      (min && (
        !Number.isFinite(Number(min)) ||
        Number(min) < 0
      )) ||
      (max && (
        !Number.isFinite(Number(max)) ||
        Number(max) < 0
      )) ||
      (min && max && Number(min) > Number(max))
    ) {
      setError('Please enter a valid price range.');
      return;
    }

    setError('');

    const next = new URLSearchParams(params);

    if (min) {
      next.set('minPrice', min);
    } else {
      next.delete('minPrice');
    }

    if (max) {
      next.set('maxPrice', max);
    } else {
      next.delete('maxPrice');
    }

    next.set('page', '1');
    setParams(next);
  };

  // =====================================
  // CLEAR FILTERS
  // =====================================

  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setError('');

    setParams(new URLSearchParams());
  };

  // =====================================
  // CATEGORY IMAGE
  // Supports external AND local images.
  // =====================================

  const categoryImage = (category) => {
    const product = allProducts.find(
      item =>
        item.category === category &&
        typeof item.image_url === 'string' &&
        item.image_url.trim() !== ''
    );

    return (
      product?.image_url ||
      '/images/no-image.svg'
    );
  };

  // =====================================
  // CATEGORY NAVIGATION
  // =====================================

  const goToCategory = (category) => {
    setParams(
      new URLSearchParams({
        category,
        page: '1'
      })
    );
  };

  // =====================================
  // FEATURED AND POPULAR PRODUCTS
  // =====================================

  const featured = allProducts.slice(0, 8);

  const popular = [...allProducts]
    .sort(
      (a, b) =>
        Number(b.stock) - Number(a.stock)
    )
    .slice(0, 8);

  const banner = banners[activeBanner];

  return (
    <div className="mystore-home">

      {/* =================================
          PROMOTIONAL HERO
      ================================= */}

      {!hasFilters && (
        <>

          <section
            className={`hero-banner ${banner.theme}`}
          >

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
                      ?.scrollIntoView({
                        behavior: 'smooth'
                      });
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
                    activeBanner === index
                      ? 'active'
                      : ''
                  }
                  onClick={() =>
                    setActiveBanner(index)
                  }
                  aria-label={`Show banner ${index + 1}`}
                />
              ))}

            </div>

          </section>

          {/* =================================
              SHOP BY CATEGORY
          ================================= */}

          <section className="home-section">

            <div className="section-heading">

              <div>
                <h2>Shop by category</h2>
                <p>
                  Explore our product collections.
                </p>
              </div>

            </div>

            <div className="category-grid">

              {categories.map(category => (

                <button
                  key={category}
                  className="category-card"
                  onClick={() =>
                    goToCategory(category)
                  }
                >

                  <img
                    src={categoryImage(category)}
                    alt={category}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        '/images/no-image.svg';
                    }}
                  />

                  <strong>{category}</strong>

                  <span>Explore →</span>

                </button>

              ))}

            </div>

          </section>

          {/* =================================
              FEATURED PRODUCTS
          ================================= */}

          <ProductSection
            title="Featured products"
            subtitle="Discover products selected from our catalogue."
            products={featured}
          />

          {/* =================================
              POPULAR PRODUCTS
          ================================= */}

          <ProductSection
            title="Popular picks"
            subtitle="Explore more products from MYStore."
            products={popular}
          />

        </>
      )}

      {/* =================================
          MAIN PRODUCT CATALOGUE
      ================================= */}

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
              onChange={e =>
                update('category', e.target.value)
              }
            >

              <option value="">
                All categories
              </option>

              {categories.map(category => (
                <option
                  key={category}
                  value={category}
                >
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
              onChange={e =>
                setMinPrice(e.target.value)
              }
            />

            <input
              type="number"
              min="0"
              placeholder="Maximum price"
              value={maxPrice}
              onChange={e =>
                setMaxPrice(e.target.value)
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
                value={params.get('sort') || 'newest'}
                onChange={e =>
                  update('sort', e.target.value)
                }
                aria-label="Sort products"
              >

                <option value="newest">
                  Newest
                </option>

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
              <p>Loading products...</p>
            )}

            {error && (
              <p className="error">{error}</p>
            )}

            {!loading &&
              !error &&
              products.length === 0 && (

              <div className="empty">

                <h3>No products found</h3>

                <button onClick={clearFilters}>
                  Clear filters
                </button>

              </div>
            )}

            {!loading && !error && (
              <div className="grid">

                {products.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}

              </div>
            )}

            {/* =================================
                PAGINATION
            ================================= */}

            {!loading &&
              pagination &&
              pagination.totalPages > 1 && (

              <div className="pagination">

                <button
                  disabled={currentPage <= 1}
                  onClick={() =>
                    update(
                      'page',
                      String(currentPage - 1)
                    )
                  }
                >
                  Previous
                </button>

                <span>
                  Page {pagination.currentPage} of{' '}
                  {pagination.totalPages}
                </span>

                <button
                  disabled={
                    currentPage >= pagination.totalPages
                  }
                  onClick={() =>
                    update(
                      'page',
                      String(currentPage + 1)
                    )
                  }
                >
                  Next
                </button>

              </div>
            )}

          </div>

        </div>

      </section>

    </div>
  );
}


// =====================================
// REUSABLE PRODUCT CARD
// =====================================

function ProductCard({ product }) {
  return (
    <article className="card">

      <Link to={`/product/${product.id}`}>

        <img
          src={
            product.image_url ||
            '/images/no-image.svg'
          }
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              '/images/no-image.svg';
          }}
        />

        <h3>{product.name}</h3>

      </Link>

      <span className="product-category">
        {product.category}
      </span>

      <strong>
        {money(product.price)}
      </strong>

      <span className="stock-info">
        {product.stock > 0
          ? 'In stock'
          : 'Out of stock'}
      </span>

      <AddToCart product={product} />

    </article>
  );
}


// =====================================
// REUSABLE PRODUCT CAROUSEL
// =====================================

function ProductSection({
  title,
  subtitle,
  products
}) {
  if (!products.length) {
    return null;
  }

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
