import { useState } from "react";
import { Link } from "react-router-dom";
import { STORES } from "../data/stores";

function StoreCard({ store }) {
  const [imgError, setImgError] = useState(false);

  return (
    <a
      className="store-card"
      href={store.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="store-card-icon">
        {store.logo && !imgError ? (
          <img
            src={store.logo}
            alt={`${store.name} logo`}
            width={32}
            height={32}
            loading="lazy"
            style={{ objectFit: "contain", borderRadius: "6px" }}
            onError={() => setImgError(true)}
          />
        ) : (
          store.initial
        )}
      </span>
      <span className="store-card-name">{store.name}</span>
    </a>
  );
}

function Stores() {
  return (
    <main className="container product-page">
      <Link className="back-link" to="/">
        &larr; Back to Home
      </Link>

      <div className="section-heading">
        <h2>Stores</h2>
        <p className="secondary-text">
          Jump straight to the stores we track prices from.
        </p>
      </div>

      <div className="store-grid">
        {STORES.map((store) => (
          <StoreCard key={store.name} store={store} />
        ))}
      </div>
    </main>
  );
}

export default Stores;
