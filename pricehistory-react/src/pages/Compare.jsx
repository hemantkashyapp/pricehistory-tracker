import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const STORAGE_KEY = "pricepulse.amazon.compare.v1";
const AMAZON_HOSTS = new Set(["amazon.in", "www.amazon.in"]);

const CATEGORY_FIELDS = {
  Mobile: ["Brand", "Model", "Price", "Rating", "RAM", "Storage", "Processor", "Display", "Battery", "Rear camera", "Front camera", "Operating system", "Connectivity", "Warranty"],
  Laptop: ["Brand", "Model", "Price", "Rating", "Processor", "RAM", "Storage", "Graphics", "Display", "Operating system", "Battery", "Weight", "Warranty"],
  Television: ["Brand", "Model", "Price", "Rating", "Screen size", "Resolution", "Display technology", "Refresh rate", "Smart TV platform", "HDR", "Sound output", "Connectivity", "Warranty"],
  Audio: ["Brand", "Model", "Price", "Rating", "Type", "Connectivity", "Noise cancellation", "Battery life", "Microphone", "Driver size", "Water resistance", "Warranty"],
  Appliance: ["Brand", "Model", "Price", "Rating", "Appliance type", "Capacity", "Power", "Dimensions", "Material", "Special features", "Warranty"],
  Fashion: ["Brand", "Product type", "Price", "Rating", "Material", "Colour", "Size", "Fit", "Pattern", "Care instructions"],
  Other: ["Brand", "Model", "Price", "Rating", "Product type", "Colour", "Material", "Dimensions", "Special features", "Warranty"]
};

function validateAmazonUrl(value) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || !AMAZON_HOSTS.has(url.hostname.toLowerCase())) return false;
    return /\/(?:dp|gp\/product)\/[A-Z0-9]{10}/i.test(url.pathname);
  } catch {
    return false;
  }
}

function readSavedProducts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { first: parsed.first || null, second: parsed.second || null };
  } catch {
    return { first: null, second: null };
  }
}

function money(value) {
  if (value == null || value === "") return "Not captured";
  const numeric = Number(value);
  return Number.isFinite(numeric)
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(numeric)
    : String(value);
}

function getField(product, label) {
  if (!product) return null;
  if (label === "Brand") return product.brand || product.specs?.Brand || null;
  if (label === "Model") return product.model || product.specs?.["Model Name"] || product.specs?.["Model Number"] || product.specs?.Model || product.title || null;
  if (label === "Price") return product.price != null ? money(product.price) : (product.priceText || null);
  if (label === "Rating") return product.rating || null;
  if (product.specs?.[label]) return product.specs[label];
  const exactInsensitive = Object.entries(product.specs || {}).find(([key]) => key.toLowerCase() === label.toLowerCase());
  if (exactInsensitive) return exactInsensitive[1];
  const aliases = {
    RAM: /ram|memory size|installed memory/i,
    Storage: /storage|internal memory|hard.?drive|ssd capacity/i,
    Processor: /processor|cpu|chipset/i,
    Graphics: /graphics|gpu|video card/i,
    Display: /display|screen size|screen type|panel type/i,
    Battery: /battery|battery capacity/i,
    "Rear camera": /rear camera|primary camera|main camera/i,
    "Front camera": /front camera|selfie camera/i,
    "Operating system": /operating system|os name/i,
    Connectivity: /wireless|connectivity|bluetooth|wi.?fi/i,
    Warranty: /warranty/i,
    "Screen size": /screen size|display size/i,
    Resolution: /resolution/i,
    "Display technology": /display technology|panel type|display type/i,
    "Refresh rate": /refresh rate/i,
    "Smart TV platform": /operating system|smart tv|tv platform/i,
    HDR: /hdr/i,
    "Sound output": /sound output|speaker output|audio output/i,
    Type: /headphone type|form factor|product type/i,
    "Noise cancellation": /noise control|noise cancellation|anc/i,
    "Battery life": /battery life|playback time/i,
    Microphone: /microphone|mic/i,
    "Driver size": /driver size|driver unit/i,
    "Water resistance": /water resistant|water resistance|ipx/i,
    Capacity: /capacity/i,
    Power: /wattage|power|rated power/i,
    Dimensions: /dimensions|product dimensions/i,
    Material: /material/i,
    Colour: /colour|color/i,
    Size: /size/i,
    Fit: /fit/i,
    Pattern: /pattern/i,
    "Care instructions": /care instructions|care/i,
    Weight: /weight|item weight/i,
    Brand: /brand|manufacturer/i,
    Model: /model name|model number|model/i
  };
  const pattern = aliases[label];
  if (pattern) {
    const match = Object.entries(product.specs || {}).find(([key]) => pattern.test(key));
    if (match) return match[1];
  }
  return null;
}

function inferCategory(product) {
  const text = `${product?.category || ""} ${product?.title || ""}`.toLowerCase();
  if (/mobile|smartphone|iphone|android phone|handset/.test(text)) return "Mobile";
  if (/laptop|notebook|chromebook|macbook/.test(text)) return "Laptop";
  if (/television|\btv\b|smart tv/.test(text)) return "Television";
  if (/headphone|earbud|earphone|speaker|soundbar|headset/.test(text)) return "Audio";
  if (/mixer|grinder|refrigerator|washing machine|microwave|air conditioner|\bac\b|vacuum|coffee maker/.test(text)) return "Appliance";
  if (/shirt|shoe|sneaker|dress|jeans|jacket|kurta|saree|watch|bag|fashion/.test(text)) return "Fashion";
  return "Other";
}

function ProductSlot({ number, product, url, setUrl, onOpen, onClear, invalid }) {
  return (
    <section className="compare-product-slot">
      <div className="compare-slot-heading"><span className="compare-slot-number">0{number}</span><div><h3>Product {number}</h3><p>Paste an Amazon.in product link</p></div></div>
      <label className="compare-url-label" htmlFor={`amazon-url-${number}`}>Amazon product URL</label>
      <input id={`amazon-url-${number}`} className="compare-url-input" type="url" placeholder="https://www.amazon.in/dp/..." value={url} onChange={(e) => setUrl(e.target.value)} />
      {invalid && <p className="compare-inline-error">Enter a valid Amazon.in product link containing a product ID.</p>}
      <button className="compare-open-button" type="button" onClick={onOpen} disabled={!validateAmazonUrl(url)}>Open on Amazon ↗</button>
      {product ? (
        <div className="compare-captured-product">
          {product.image && <img src={product.image} alt="" />}
          <div><strong>{product.title}</strong><span>{product.category || "Category not detected"} · {money(product.price)}</span><small>Captured from Amazon page</small></div>
          <button type="button" className="compare-clear" onClick={onClear} aria-label={`Remove product ${number}`}>×</button>
        </div>
      ) : <p className="compare-slot-help">After opening the product page, click the PricePulse extension and choose “Capture for Compare”.</p>}
    </section>
  );
}

export default function Compare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [saved, setSaved] = useState(readSavedProducts);
  const [urls, setUrls] = useState(() => {
    const products = readSavedProducts();
    return { first: products.first?.url || "", second: products.second?.url || "" };
  });
  const [invalid, setInvalid] = useState({ first: false, second: false });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const syncFromStorage = (event) => {
      if (event.key && event.key !== STORAGE_KEY) return;
      setSaved(readSavedProducts());
    };
    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, []);

  useEffect(() => {
    const encoded = searchParams.get("captured");
    const slot = searchParams.get("slot");
    if (!encoded || !["1", "2"].includes(slot)) return;
    try {
      let product;
      try { product = JSON.parse(encoded); }
      catch { product = JSON.parse(decodeURIComponent(encoded)); }
      if (!product?.title) throw new Error("The captured page did not contain a product title.");
      const key = slot === "1" ? "first" : "second";
      const latest = readSavedProducts();
      const next = { ...latest, [key]: product };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaved(next);
      setUrls((current) => ({ ...current, [key]: product.url || current[key] }));
      setNotice(`Product ${slot} captured successfully. Product ${slot === "1" ? "2" : "1"} remains saved.`);
    } catch (error) {
      setNotice(error.message || "Could not read captured product data.");
    }
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const firstCategory = saved.first ? inferCategory(saved.first) : null;
  const secondCategory = saved.second ? inferCategory(saved.second) : null;
  const sameCategory = saved.first && saved.second && firstCategory === secondCategory;
  const category = sameCategory ? firstCategory : null;
  const fields = useMemo(() => category ? CATEGORY_FIELDS[category] : [], [category]);

  function openAmazon(key) {
    const isValid = validateAmazonUrl(urls[key]);
    setInvalid((current) => ({ ...current, [key]: !isValid }));
    if (!isValid) return;
    window.open(urls[key].trim(), "_blank", "noopener,noreferrer");
    setNotice(`Amazon product page opened. Capture it using the PricePulse extension and select Product ${key === "first" ? "1" : "2"}.`);
  }

  function clearProduct(key) {
    const latest = readSavedProducts();
    const next = { ...latest, [key]: null };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next);
    setNotice("");
  }

  const rows = fields.map((field) => ({ field, a: getField(saved.first, field), b: getField(saved.second, field) }));
  const comparable = rows.filter((row) => row.a && row.b).length;
  const priceWinner = saved.first?.price != null && saved.second?.price != null
    ? (Number(saved.first.price) <= Number(saved.second.price) ? 1 : 2) : null;

  return (
    <main className="container product-page compare-page">
      <Link className="back-link" to="/">← Back to Home</Link>
      <div className="compare-hero">
        <span className="compare-eyebrow">PRICEPULSE INTELLIGENCE</span>
        <h1>Compare Amazon Products</h1>
        <p>Paste two Amazon.in links, capture each product with the extension, and compare specifications that matter for its category.</p>
      </div>

      <div className="compare-capture-note"><span>ⓘ</span><p><strong>How product capture works:</strong> Open each Amazon product page, click the PricePulse extension, choose Product 1 or Product 2, then select Capture for Compare. The extension reads the page only after your click.</p></div>
      {notice && <p className="compare-notice" role="status">{notice}</p>}

      <div className="compare-input-grid">
        <ProductSlot number={1} product={saved.first} url={urls.first} setUrl={(value) => setUrls((current) => ({ ...current, first: value }))} onOpen={() => openAmazon("first")} onClear={() => clearProduct("first")} invalid={invalid.first} />
        <ProductSlot number={2} product={saved.second} url={urls.second} setUrl={(value) => setUrls((current) => ({ ...current, second: value }))} onOpen={() => openAmazon("second")} onClear={() => clearProduct("second")} invalid={invalid.second} />
      </div>

      {saved.first && saved.second && !sameCategory && (
        <div className="compare-warning"><strong>Different product categories detected.</strong><p>Product 1 is {firstCategory}; Product 2 is {secondCategory}. Category-specific comparison is available when both products belong to the same category. Price and rating can still be compared below.</p></div>
      )}

      {saved.first && saved.second && (
        <section className="compare-results">
          <div className="compare-results-heading"><div><span className="compare-eyebrow">SIDE-BY-SIDE ANALYSIS</span><h2>Comparison results</h2><p>{sameCategory ? `${category} specifications · ${comparable} fields available on both products` : "General product comparison"}</p></div><span className="compare-category-pill">{sameCategory ? category : "Mixed categories"}</span></div>
          <div className="compare-summary-grid">
            <article><span>Product 1 price</span><strong>{money(saved.first.price)}</strong><small>{saved.first.title}</small></article>
            <article><span>Product 2 price</span><strong>{money(saved.second.price)}</strong><small>{saved.second.title}</small></article>
            <article><span>Lower price</span><strong>{priceWinner ? `Product ${priceWinner}` : "Not available"}</strong><small>{priceWinner ? "Based on captured selling price" : "Capture both prices to compare"}</small></article>
          </div>
          <div className="table-wrap"><table className="compare-table compare-dynamic-table"><thead><tr><th>Specification</th><th>{saved.first.title}</th><th>{saved.second.title}</th></tr></thead><tbody>
            {(sameCategory ? rows : [{ field: "Category", a: firstCategory, b: secondCategory }, { field: "Price", a: money(saved.first.price), b: money(saved.second.price) }, { field: "Rating", a: saved.first.rating, b: saved.second.rating }, { field: "Brand", a: saved.first.brand, b: saved.second.brand }]).map((row) => <tr key={row.field}><td>{row.field}</td><td>{row.a || "Not available"}</td><td>{row.b || "Not available"}</td></tr>)}
          </tbody></table></div>
          <p className="compare-data-footnote">Only information actually captured from the Amazon product pages is shown. Missing specifications are not guessed. Product listings and prices may change.</p>
        </section>
      )}

      <div className="compare-steps"><h3>Quick setup</h3><ol><li>Paste an Amazon.in product URL into each box.</li><li>Click <strong>Open on Amazon</strong> for each product.</li><li>On the Amazon tab, open PricePulse extension, select the matching product slot, and click <strong>Capture for Compare</strong>.</li><li>Return to this page to see the comparison. Captured products remain in this browser until you clear them.</li></ol></div>
    </main>
  );
}
