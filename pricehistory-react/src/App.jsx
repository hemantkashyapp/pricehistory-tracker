import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

const Home = lazy(() => import("./pages/Home"));
const PriceHistory = lazy(() => import("./pages/PriceHistory"));
const Compare = lazy(() => import("./pages/Compare"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const Stores = lazy(() => import("./pages/Stores"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/Login"));
const AmazonImport = lazy(() => import("./pages/AmazonImport"));
const Deals = lazy(() => import("./pages/Deals"));

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (isAuthenticated) {
    return <Navigate to={`${location.state?.from?.pathname || "/"}${location.state?.from?.search || ""}${location.state?.from?.hash || ""}`} replace />;
  }
  return <Login />;
}

function App() {
  return (
    <Suspense fallback={<main className="container"><p className="loading-message">Loading page…</p></main>}>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/price-history" element={<PriceHistory />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/stores" element={<Stores />} />
            <Route path="/amazon-import" element={<AmazonImport />} />
            <Route path="*" element={<NotFound />} />
            <Route path="/deals" element={<Deals />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
