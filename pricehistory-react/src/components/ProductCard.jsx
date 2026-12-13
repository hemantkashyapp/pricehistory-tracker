import { Link } from "react-router-dom";
import {
  getPriceStats,
  getProductImage,
  getProductUrl,
  formatPrice,
} from "../data/products";

function ProductCard({ product }) {
  const isSampleProduct = product.store === "DummyJSON";
  const { highest, lowest } = getPriceStats(product);
  const productLink = isSampleProduct
    ? product.sourceUrl || "https://dummyjson.com/products"
    : getProductUrl(product);

  return (
    <article className="product-card">

      <span className="store-badge">
        {product.store || (isSampleProduct ? "DummyJSON" : "Store")}
      </span>

      <Link className="card-image-link" to={`/product/${product.id}`}>
        <img
          src={getProductImage(product)}
          alt={product.title}
          loading="lazy"
          decoding="async"
          width="300"
          height="220"
        />
      </Link>

      {!isSampleProduct && (
        <div className="price-stats">
          <div className="stat-chip stat-high">
            <span className="stat-value">
              {formatPrice(highest, product.currency)}
            </span>
            <span className="stat-label">Highest</span>
          </div>

          <div className="stat-chip stat-low">
            <span className="stat-value">
              {formatPrice(lowest, product.currency)}
            </span>
            <span className="stat-label">Lowest</span>
          </div>
        </div>
      )}

      <h3 className="card-title">
        <Link to={`/product/${product.id}`}>{product.title}</Link>
      </h3>

      <p className="card-price">
        Price: <strong>{formatPrice(product.currentPrice, product.currency)}</strong>
      </p>

      {isSampleProduct && product.rating != null && (
        <p className="card-rating">
          Rating: <strong>{Number(product.rating).toFixed(1)} / 5</strong>
        </p>
      )}

      <div className="card-actions">
        <a
          className="btn-primary"
          href={productLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          {isSampleProduct ? "View Sample Data" : "Get Deal"}
        </a>

        <Link className="btn-secondary" to={`/product/${product.id}`}>
          {isSampleProduct ? "Product Details" : "Price History"}
        </Link>
      </div>
    </article>
  );
}

export default ProductCard;
