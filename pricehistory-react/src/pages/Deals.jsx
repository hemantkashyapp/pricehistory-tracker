import { useCallback, useEffect, useState } from "react";
import ProductGrid from "../components/ProductGrid";
import { fetchProducts } from "../data/api";
import { getBiggestDrops, formatPrice, getPriceStats } from "../data/products";

export function useRealTimeDeals(intervalMs = 30000) {
  const [deals, setDeals] = useState(() => getBiggestDrops(6));
  const [lastUpdated, setLastUpdated] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDeals = useCallback(async () => {
    try {
      setError("");
      const products = await fetchProducts();
      const list = Array.isArray(products) ? products : [];

      const ranked = [...list]
        .map((product) => {
          const { highest } = getPriceStats(product);
          const dropPercent =
            highest > 0 ? ((highest - product.currentPrice) / highest) * 100 : 0;
          return { ...product, dropPercent };
        })
        .sort((a, b) => b.dropPercent - a.dropPercent)
        .slice(0, 6);

      setDeals(ranked.length ? ranked : getBiggestDrops(6));
      setLastUpdated(new Date().toLocaleTimeString("en-IN"));
    } catch (err) {
      setError(err.message || "Live price feed unavailable; showing cached drops.");
      setDeals(getBiggestDrops(6));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeals();
    const timer = setInterval(loadDeals, intervalMs);

    return () => {
      clearInterval(timer);
    };
  }, [loadDeals, intervalMs]);

  return { deals, lastUpdated, error, loading, refreshDeals: loadDeals, formatPrice };
}

function Deals() {
  const { deals, lastUpdated, error, loading, refreshDeals } = useRealTimeDeals(30000);

  return (
    <main className="container" id="dealsPage">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Live Price Tracker</p>
          <h1>Real-Time Deals &amp; Biggest Drops</h1>
          <p className="secondary-text">
            {lastUpdated
              ? `Auto-refreshing every 30s · Last updated at ${lastUpdated}`
              : "Tracking live price drops across Amazon.in and Flipkart.com"}
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={refreshDeals}
        >
          Refresh now
        </button>
      </div>

      {error && (
        <p className="secondary-text" role="status">
          {error}
        </p>
      )}

      {loading && deals.length === 0 ? (
        <p className="loading-message">Loading live deals...</p>
      ) : (
        <ProductGrid
          products={deals}
          emptyMessage="No active deals found right now."
        />
      )}
    </main>
  );
}

export default Deals;
