import ProductGrid from "../components/ProductGrid";
import { getAllProducts } from "../data/products";

function PriceHistory() {
  return (
    <main className="container product-page">
      <div className="section-heading">
        <h2>Price History</h2>
        <p className="secondary-text">Open any product to see its full price chart.</p>
      </div>
      <ProductGrid products={getAllProducts()} />
    </main>
  );
}

export default PriceHistory;
