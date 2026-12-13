import { getAllProducts } from "./products";
const API_URL = "http://localhost:5000/api";
export const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));
export async function fetchProducts(query = "") {
  const response = await fetch(
    `${API_URL}/products?q=${encodeURIComponent(query)}`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch products");
  }

  const data = await response.json();

  return data.products;
}

export async function fetchProductById(id) {
  const response = await fetch(
    `${API_URL}/products/${encodeURIComponent(id)}`
  );

  if (!response.ok) {
    throw new Error("Product not found");
  }

  const data = await response.json();

  return data.product;
}
export async function lookupProductByUrl(urlText) {
  const words = new URL(urlText).pathname
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2);

  let bestProduct = null;
  let bestScore = 0;

  for (const product of getAllProducts()) {
    const title = product.title.toLowerCase();

    const score = words.filter((word) =>
      title.includes(word)
    ).length;

    if (score > bestScore) {
      bestProduct = product;
      bestScore = score;
    }
  }

  if (!bestProduct || bestScore < 2) {
    throw new Error(
      "We don't track this product yet. Try searching by name instead."
    );
  }

  return bestProduct;
}
