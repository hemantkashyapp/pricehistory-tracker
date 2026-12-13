function WelcomePopup({ onClose }) {
  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) onClose();
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={handleBackdropClick}>
      <section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close popup">×</button>
        <div className="modal-icon" aria-hidden="true">✦</div>
        <p className="eyebrow">Welcome to Pricely</p>
        <h2 id="welcome-title">Shop smarter!</h2>
        <p className="secondary-text">Compare product prices, explore price drops and track your spendings—all in one place.</p>
        <div className="modal-highlights"><span>✓ Price tracking</span><span>✓ Product comparison</span></div>
        <button type="button" className="btn-primary modal-cta" onClick={onClose}>Explore Pricely</button>
      </section>
    </div>
  );
}
export default WelcomePopup;
