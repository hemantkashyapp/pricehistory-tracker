import { useCallback, useEffect, useRef, useState } from "react";
import ProductGrid from "../components/ProductGrid";
import CategoryChips from "../components/CategoryChips";
import TrackUrlForm from "../components/TrackUrlForm";
import WelcomePopup from "../components/WelcomePopup";
import { fetchProducts } from "../data/api";
import { validateSearch } from "../utils/validators";

const POLL_INTERVAL_MS = 30000;

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getDiscountValue(product) {
  const explicitDiscount = Number(product.discountPercentage);
  if (Number.isFinite(explicitDiscount) && explicitDiscount > 0) {
    return explicitDiscount;
  }

  const prices = [
    ...(Array.isArray(product.history) ? product.history.map((p) => Number(p.price)) : []),
    Number(product.currentPrice)
  ].filter((price) => Number.isFinite(price) && price > 0);

  if (prices.length === 0 || !Number.isFinite(Number(product.currentPrice))) {
    return 0;
  }

  const highest = Math.max(...prices);
  return highest > 0 ? ((highest - Number(product.currentPrice)) / highest) * 100 : 0;
}

function buildTopDeals(products, count = 6) {
  return [...products]
    .sort((a, b) => getDiscountValue(b) - getDiscountValue(a))
    .slice(0, count);
}

function Home() {
  const [query, setQuery] = useState("");
  const [showWelcome, setShowWelcome] = useState(false);

  const [activeFilter, setActiveFilter] = useState(null);
  const [searchResults, setSearchResults] = useState([]);

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dealProducts, setDealProducts] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");

  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [queryError, setQueryError] = useState("");
  const [homeLoading, setHomeLoading] = useState(true);
  const [syncError, setSyncError] = useState("");

  const latestRequest = useRef(0);
  const searchDebounce = useRef(null);

  const isCategoryFilter =
    activeFilter && categories.includes(activeFilter);

  const syncProducts = useCallback(async ({ isInitial = false } = {}) => {
    try {
      const products = await fetchProducts("");
      const list = Array.isArray(products) ? products : [];

      setAllProducts(list);

      const uniqueCategories = [
        ...new Set(list.map((product) => product.category).filter(Boolean))
      ].sort();

      setCategories(uniqueCategories);
      setDealProducts(buildTopDeals(list, 6));
      setLastUpdated(new Date().toLocaleTimeString("en-IN"));
      setSyncError("");
      if (isInitial) {
        setErrorMessage("");
      }
    } catch (error) {
      console.error("Product sync error:", error);
      setSyncError(error.message || "Live price sync unavailable.");
      if (isInitial) {
        setErrorMessage("Unable to load homepage products.");
      }
    } finally {
      if (isInitial) {
        setHomeLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem("pricely-welcome-seen")) {
      setShowWelcome(true);
    }

    syncProducts({ isInitial: true });

    const timer = setInterval(() => {
      syncProducts({ isInitial: false });
    }, POLL_INTERVAL_MS);

    return () => {
      clearInterval(timer);
    };
  }, [syncProducts]);

  useEffect(() => {
    if (searchDebounce.current) clearTimeout(searchDebounce.current);
    const term = query.trim();
    if (term.length < 2) return undefined;

    searchDebounce.current = setTimeout(() => {
      runSearch(term);
    }, 500);

    return () => {
      if (searchDebounce.current) clearTimeout(searchDebounce.current);
    };
  }, [query]);

  function closeWelcome() {
    sessionStorage.setItem("pricely-welcome-seen", "true");
    setShowWelcome(false);
  }

  async function runSearch(term) {
    const requestId = ++latestRequest.current;

    setActiveFilter(term);
    setStatus("loading");
    setErrorMessage("");

    try {
      const found = await fetchProducts(term);

      if (requestId !== latestRequest.current) return;

      setSearchResults(Array.isArray(found) ? found : []);
      setStatus("success");
    } catch (error) {
      if (requestId !== latestRequest.current) return;

      setErrorMessage(error.message || "Something went wrong.");
      setStatus("error");
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    if (searchDebounce.current) clearTimeout(searchDebounce.current);
    const message = validateSearch(query);
    setQueryError(message);

    if (message) return;

    runSearch(query.trim());
  }

  function handleCategoryClick(category) {
    latestRequest.current++;

    const filteredProducts = allProducts.filter(
      (product) => product.category === category
    );

    setActiveFilter(category);
    setSearchResults(filteredProducts);
    setStatus("success");
    setErrorMessage("");
    setQueryError("");
    setQuery("");
  }

  function clearSearch() {
    latestRequest.current++;

    setActiveFilter(null);
    setSearchResults([]);
    setStatus("idle");
    setErrorMessage("");
    setQueryError("");
    setQuery("");
  }

  function handleBackToTop() {
    clearSearch();
    scrollToTop();
  }

  return (
    <main id="homeTop">
      <div className="container popup-launch-row">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setShowWelcome(true)}
        >
          What's new?
        </button>
      </div>

      {showWelcome && (
        <WelcomePopup onClose={closeWelcome} />
      )}

      <section className="hero container">
        <p className="eyebrow">
          Simple price tracking
        </p>

        <h1>
          Never buy at the wrong price again
        </h1>

        <p className="hero-description">
          Search a product below to explore available products
          and compare their prices.
        </p>

        <form
          className="search-form"
          onSubmit={handleSearchSubmit}
        >
          <label
            htmlFor="productInput"
            className="sr-only"
          >
            Search products
          </label>

          <input
            id="productInput"
            type="text"
            autoComplete="off"
            placeholder="Search for a phone, watch, laptop..."
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />

          <button type="submit">
            Search
          </button>
        </form>

        {queryError && (
          <p className="field-error" role="alert">
            {queryError}
          </p>
        )}
      </section>

      {activeFilter && (
        <section
          className="container"
          id="searchResultsSection"
        >
          <div className="section-heading">
            <h2>
              Results for "{activeFilter}"
            </h2>

            {isCategoryFilter ? (
              <button
                type="button"
                className="btn-secondary top-return-button"
                onClick={handleBackToTop}
              >
                &larr; Back to top
              </button>
            ) : (
              <button
                type="button"
                className="btn-secondary"
                onClick={clearSearch}
              >
                Clear
              </button>
            )}
          </div>

          {status === "loading" && (
            <p className="loading-message">
              Searching products...
            </p>
          )}

          {status === "error" && (
            <div className="error-box">
              <p>{errorMessage}</p>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => runSearch(activeFilter)}
              >
                Try again
              </button>
            </div>
          )}

          {status === "success" && (
            <ProductGrid
              products={searchResults}
              emptyMessage={`No products match "${activeFilter}". Try another keyword.`}
            />
          )}
        </section>
      )}

      <section className="container">
        <TrackUrlForm />
      </section>

      <section
        className="container"
        id="categories"
      >
        <div className="section-heading">
          <h2>Popular Categories</h2>
        </div>

        {homeLoading ? (
          <p className="loading-message">
            Loading categories...
          </p>
        ) : (
          <CategoryChips
            categories={categories}
            onSelect={handleCategoryClick}
          />
        )}
      </section>

      <section
        className="container"
        id="deals"
      >
        <div className="section-heading">
          <h2>Deals and Drops</h2>

          <p className="secondary-text">
            {lastUpdated
              ? `Live price polling every 30s · Updated at ${lastUpdated}`
              : "Products with the highest price drops"}
          </p>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => syncProducts({ isInitial: false })}
          >
            Refresh prices
          </button>
        </div>

        {syncError && !homeLoading && (
          <p className="secondary-text" role="status">
            {syncError}
          </p>
        )}

        {homeLoading ? (
          <p className="loading-message">
            Loading deals...
          </p>
        ) : (
          <ProductGrid
            products={dealProducts}
            emptyMessage="No deals available."
          />
        )}
      </section>
    </main>
  );
}

export default Home;
