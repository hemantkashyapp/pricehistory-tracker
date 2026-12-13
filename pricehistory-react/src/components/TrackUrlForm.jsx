import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormInput from "./FormInput";
import { validateProductUrl } from "../utils/validators";
import { lookupProductByUrl } from "../data/api";

function TrackUrlForm() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validateProductUrl(url);
    setError(message);
    if (message) return; 

    setStatus("loading");
    try {
      const product = await lookupProductByUrl(url.trim());
      navigate(`/product/${product.id}`);
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
    const error = validateProductUrl(url);
if (error) {
  setError(error);
  return;
}
window.open(url.trim(), "_blank", "noopener,noreferrer");
  }

  return (
    <form className="panel-form" onSubmit={handleSubmit} noValidate>
      <FormInput
        id="productUrl"
        label="Have an Amazon.in product link? Paste it here"
        type="url"
        placeholder="https://www.amazon.in/..."
        value={url}
        error={error}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button type="submit" className="btn-primary" disabled={status === "loading"}>
        {status === "loading" ? "Looking up..." : "Track price"}
      </button>
    </form>
  );
}

export default TrackUrlForm;
