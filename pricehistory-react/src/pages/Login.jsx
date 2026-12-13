import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const destination = location.state?.from?.pathname || "/";
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!email.trim() || !password) return setError("Please enter your email and password.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Password must contain at least 6 characters.");
    if (isSignup) {
      if (!name.trim()) return setError("Please enter your name.");
      if (password !== confirmPassword) return setError("Passwords do not match.");
      login({ name: name.trim(), email: email.trim() });
      setSuccess("Demo account created successfully. Redirecting...");
    } else {
      login({ name: email.split("@")[0], email: email.trim() });
      setSuccess("Demo login successful. Redirecting...");
    }
    setTimeout(() => navigate(destination, { replace: true }), 400);
  }

  return (
    <main className="auth-page container">
      <section className="auth-card">
        <Link to="/" className="auth-brand">Price<span>History</span></Link>
        <p className="eyebrow">Your shopping companion</p>
        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="secondary-text">{isSignup ? "Save your favourite products and keep track of deals." : "Log in to continue tracking prices and planning trips."}</p>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {isSignup && <label>Full name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<div className="password-field"><input type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" /><button type="button" className="password-toggle" onClick={() => setShowPassword(v => !v)}>{showPassword ? "Hide" : "Show"}</button></div></label>
          {isSignup && <label>Confirm password<input type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter password" /></label>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && <p className="auth-success" role="status">{success}</p>}
          <button className="btn-primary auth-submit" type="submit">{isSignup ? "Create account" : "Log in"}</button>
        </form>
        <p className="auth-switch">{isSignup ? "Already have an account?" : "New to Pricely?"} <button type="button" onClick={() => { setIsSignup(v => !v); setError(""); setSuccess(""); }}>{isSignup ? "Log in" : "Create an account"}</button></p>
        <p className="demo-warning">Demo only: this page stores a basic profile in this browser. It does not verify credentials or provide secure authentication.</p>
      </section>
    </main>
  );
}

export default Login;
