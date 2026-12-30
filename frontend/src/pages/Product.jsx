
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, money } from '../api';
import AddToCart from '../components/AddToCart';

const FALLBACK_IMAGE = '/images/no-image.svg';

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError('');
        setProduct(null);
        setRelatedProducts([]);
        setQuantity(1);

        const data = await api(`/products/${id}`);

        if (!active) return;

        setProduct(data);
        setSelectedImage(data.image_url || FALLBACK_IMAGE);

        if (data.category) {
          try {
            const response = await api(
              `/products?category=${encodeURIComponent(data.category)}&limit=5`
            );

            if (!active) return;

            const items = Array.isArray(response)
              ? response
              : response.products || [];

            setRelatedProducts(
              items.filter(item => String(item.id) !== String(data.id))
                .slice(0, 4)
            );
          } catch {
            setRelatedProducts([]);
          }
        }
      } catch (e) {
        if (active) setError(e.message || 'Unable to load product.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="product-message">Loading product...</div>;
  }

  if (error) {
    return (
      <div className="product-message error">
        <h2>Unable to load product</h2>
        <p>{error}</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  if (!product) return null;

  const images = [
    ...new Set([
      product.image_url,
      ...(Array.isArray(product.images) ? product.images : [])
    ].filter(Boolean))
  ];

  const stock = Number(product.stock) || 0;
  const outOfStock = stock <= 0;

  const description =
    product.description || 'No detailed description is available for this product.';

  const changeQuantity = (amount) => {
    setQuantity(current =>
      Math.max(1, Math.min(stock, current + amount))
    );
  };

  const buyNow = () => {
    if (outOfStock) return;

    // AddToCart handles the normal cart action.
    // This button takes the customer to the cart.
    navigate('/cart');
  };

  return (
    <main className="product-details-page">

      <div className="product-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <strong>{product.name}</strong>
      </div>

      <section className="product-details-layout">

        {/* PRODUCT IMAGES */}
        <div className="product-gallery">

          <div className="product-main-image">
            <img
              src={selectedImage || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          {images.length > 1 && (
            <div className="product-thumbnails">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  className={selectedImage === image ? 'active' : ''}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* PRODUCT INFORMATION */}
        <div className="product-details-info">

          <span className="product-category-label">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <h2 className="product-detail-price">
            {money(product.price)}
          </h2>

          <div className={`product-stock ${outOfStock ? 'out' : 'available'}`}>
            {outOfStock
              ? 'Currently unavailable'
              : `In stock – ${stock} available`}
          </div>

          <div className="product-description">
            <h3>Product Description</h3>
            <p>{description}</p>
          </div>

          {product.brand && (
            <p><strong>Brand:</strong> {product.brand}</p>
          )}

          {product.sku && (
            <p><strong>SKU:</strong> {product.sku}</p>
          )}

          <div className="product-quantity">
            <strong>Quantity</strong>

            <div className="quantity-controls">
              <button
                onClick={() => changeQuantity(-1)}
                disabled={quantity <= 1}
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={() => changeQuantity(1)}
                disabled={quantity >= stock}
              >
                +
              </button>
            </div>
          </div>

          <div className="product-actions">
            <div className="product-add-cart">
              <AddToCart
                product={product}
                quantity={quantity}
              />
            </div>

            <button
              className="buy-now-button"
              onClick={buyNow}
              disabled={outOfStock}
            >
              Buy Now
            </button>
          </div>

          <div className="product-benefits">
            <p>✓ Secure shopping</p>
            <p>✓ Quality products</p>
            <p>✓ Easy ordering</p>
          </div>

        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="related-products">
          <div className="related-heading">
            <h2>You may also like</h2>
            <p>Explore more products from this category.</p>
          </div>

          <div className="related-products-grid">
            {relatedProducts.map(item => (
              <Link
                to={`/product/${item.id}`}
                className="related-product-card"
                key={item.id}
              >
                <img
                  src={item.image_url || FALLBACK_IMAGE}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />

                <h3>{item.name}</h3>
                <strong>{money(item.price)}</strong>
              </Link>
            ))}
          </div>
        </section>
      )}

    </main>
  );
}
