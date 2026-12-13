
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ProductGrid from "../components/ProductGrid";
import PriceChart from "../components/PriceChart";
import { fetchProductById, fetchProducts } from "../data/api";
import {
  formatPrice,
  getProductImage,
  getProductUrl,
  getPriceStats
} from "../data/products";

function ProductPage() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      setStatus("loading");
      setProduct(null);

      try {
        const found = await fetchProductById(id);

        if (ignore) return;

        setProduct(found);
        setStatus("success");

        // Fetch similar products from DummyJSON
        const allProducts = await fetchProducts("");

        if (!ignore) {
          const similar = allProducts
            .filter(
              (item) =>
                item.id !== found.id &&
                item.category === found.category
            )
            .slice(0, 4);

          setRecommendations(similar);
        }
      } catch (error) {
        if (!ignore) {
          console.error("Product loading error:", error);
          setStatus("error");
        }
      }
    }

    loadProduct();

    window.scrollTo({ top: 0, behavior: "smooth" });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <main className="container product-page">
        <p className="loading-message">Loading product...</p>
      </main>
    );
  }

  if (status === "error" || !product) {
    return (
      <main className="container product-page">
        <Link className="back-link" to="/">
          &larr; Back to Home
        </Link>

        <h1>Product not found</h1>

        <p className="secondary-text">
          Please return to the homepage and select another product.
        </p>
      </main>
    );
  }

  const isSampleProduct = product.store === "DummyJSON";

  const productLink = isSampleProduct
    ? product.sourceUrl || "https://dummyjson.com/products"
    : getProductUrl(product);

  const history = product.history || [];

  const { highest, lowest } = isSampleProduct
    ? { highest: null, lowest: null }
    : getPriceStats(product);

  const chartHistory = [
    ...history,
    {
      date: new Date().toISOString().slice(0, 10),
      price: product.currentPrice
    }
  ];

  return (
    <main className="container product-page">
      <Link className="back-link" to="/">
        &larr; Back to Home
      </Link>

      <section className="product-details">
        <div className="product-details-grid">
          <img
            src={getProductImage(product)}
            alt={product.title}
          />

          <div>
            <span className="store-badge">
              {product.store}
            </span>

            <h1>{product.title}</h1>

            <p className="secondary-text">
              {product.category}
            </p>

            <p className="price">
              {formatPrice(product.currentPrice, product.currency)}
            </p>

            {product.rating != null && (
              <p>
                Rating: <strong>{Number(product.rating).toFixed(1)} / 5</strong>
              </p>
            )}

            {product.discountPercentage != null && (
              <p>
                Discount:{" "}
                <strong>
                  {Number(product.discountPercentage).toFixed(1)}%
                </strong>
              </p>
            )}

            {product.description && (
              <p className="secondary-text">
                {product.description}
              </p>
            )}

            <a
              className="btn-primary"
              href={productLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {isSampleProduct ? "View Sample Data" : "Get Deal"}
            </a>

            <Link
              className="btn-secondary compare-link"
              to={`/compare?a=${product.id}`}
            >
              Compare with another product
            </Link>
          </div>
        </div>

        {isSampleProduct ? (
          <p className="secondary-text">
            This is sample product data. Historical price records
            are not available for this product.
          </p>
        ) : (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Current Price</h3>
              <p>
                {formatPrice(product.currentPrice, product.currency)}
              </p>
            </div>

            <div className="stat-card stat-card-low">
              <h3>Lowest Recorded</h3>
              <p>{formatPrice(lowest, product.currency)}</p>
            </div>

            <div className="stat-card stat-card-high">
              <h3>Highest Recorded</h3>
              <p>{formatPrice(highest, product.currency)}</p>
            </div>
          </div>
        )}
      </section>

      {!isSampleProduct && (
        <section className="chart-section">
          <h2>Price History</h2>
          <p className="secondary-text">
            Every recorded price for this product.
          </p>

          <PriceChart history={chartHistory} />
        </section>
      )}

      <section className="recommendations-section">
        <div className="section-heading">
          <h2>Recommended for you</h2>
        </div>

        {recommendations.length > 0 ? (
          <ProductGrid products={recommendations} />
        ) : (
          <p className="secondary-text">
            No similar products found.
          </p>
        )}
      </section>
    </main>
  );
}

export default ProductPage;
