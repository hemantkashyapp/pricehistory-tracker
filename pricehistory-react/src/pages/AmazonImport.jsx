import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const STORAGE_KEY = "pricepulse:amazonOrders";
const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);

function readOrders() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}

function monthLabel(key) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

function AmazonImport() {
  const [params] = useSearchParams();
  const [orders, setOrders] = useState(readOrders);
  const [notice, setNotice] = useState("Your Amazon order analytics are stored locally in this browser.");
  const [range, setRange] = useState("all");
  const rawOrders = params.get("orders");

  useEffect(() => {
    if (!rawOrders) return;
    try {
      const incoming = JSON.parse(rawOrders);
      if (!Array.isArray(incoming)) throw new Error("Invalid order import data.");
      const previous = readOrders();
      const map = new Map(previous.map((order) => [order.orderId, order]));
      let added = 0;
      incoming.forEach((order) => {
        if (!order || !order.orderId) return;
        if (!map.has(order.orderId)) added += 1;
        map.set(order.orderId, { ...map.get(order.orderId), ...order });
      });
      const next = [...map.values()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setOrders(next);
      setNotice(`${added} new order(s) imported. ${incoming.length - added} duplicate(s) updated or skipped.`);
      window.history.replaceState({}, "", window.location.pathname);
    } catch (error) {
      setNotice(error.message || "Could not import the order data. Try capturing again.");
    }
  }, [rawOrders]);

  const filteredOrders = useMemo(() => {
    if (range === "all") return orders;
    const months = Number(range);
    const cutoff = new Date(); cutoff.setMonth(cutoff.getMonth() - months);
    return orders.filter((order) => order.date && new Date(`${order.date}T00:00:00`) >= cutoff);
  }, [orders, range]);

  const stats = useMemo(() => {
    const valid = filteredOrders.filter((order) => Number.isFinite(Number(order.total)) && order.total != null);
    const total = valid.reduce((sum, order) => sum + Number(order.total), 0);
    const delivered = filteredOrders.filter((order) => order.status === "Delivered").length;
    const monthly = {};
    valid.forEach((order) => {
      const key = (order.date || "").slice(0, 7);
      if (key) monthly[key] = (monthly[key] || 0) + Number(order.total);
    });
    const monthKeys = Object.keys(monthly).sort().slice(-6);
    const max = Math.max(1, ...monthKeys.map((key) => monthly[key]));
    const highest = valid.reduce((best, order) => !best || Number(order.total) > Number(best.total) ? order : best, null);
    return { total, count: filteredOrders.length, average: valid.length ? total / valid.length : 0, delivered, monthly: monthKeys.map((key) => ({ key, label: monthLabel(key), amount: monthly[key], height: Math.max(5, monthly[key] / max * 100) })), highest };
  }, [filteredOrders]);

  const clearOrders = () => {
    if (!window.confirm("Delete all imported Amazon order data from this browser?")) return;
    localStorage.removeItem(STORAGE_KEY); setOrders([]); setNotice("All imported order data was deleted from this browser.");
  };

  return (
    <main className="container order-dashboard">
      <div className="order-dashboard-heading">
        <div><p className="eyebrow">AMAZON ORDER INTELLIGENCE</p><h1>Order Analytics</h1><p className="secondary-text">Understand your purchase history and spending patterns.</p></div>
        <div className="dashboard-actions"><Link className="btn-secondary" to="/">Back to PricePulse</Link><button className="btn-secondary" onClick={clearOrders}>Clear data</button></div>
      </div>
      <div className="import-notice" role="status">{notice}</div>
      <div className="order-toolbar"><div><strong>{filteredOrders.length}</strong> orders in view <span className="secondary-text">· {orders.length} imported total</span></div><select value={range} onChange={(event) => setRange(event.target.value)} aria-label="Filter date range"><option value="all">All time</option><option value="1">Last month</option><option value="3">Last 3 months</option><option value="6">Last 6 months</option><option value="12">Last 12 months</option></select></div>

      <section className="order-stat-grid">
        <article className="order-stat"><span>Total spending</span><strong>{money(stats.total)}</strong><small>Based on imported order totals</small></article>
        <article className="order-stat"><span>Total orders</span><strong>{stats.count}</strong><small>Unique order records</small></article>
        <article className="order-stat"><span>Average order value</span><strong>{money(stats.average)}</strong><small>Average of orders with totals</small></article>
        <article className="order-stat"><span>Delivered orders</span><strong>{stats.delivered}</strong><small>Based on detected status text</small></article>
      </section>

      <section className="order-panel">
        <div className="panel-heading"><div><h2>Monthly spending</h2><p className="secondary-text">Captured order totals by month</p></div></div>
        {stats.monthly.length ? <div className="spending-chart" role="img" aria-label="Monthly spending bar chart">{stats.monthly.map((item) => <div className="spending-column" key={item.key}><strong>{money(item.amount)}</strong><div className="spending-track"><span style={{ height: `${item.height}%` }} /></div><small>{item.label}</small></div>)}</div> : <p className="empty-message">Import orders with readable dates and totals to see your spending graph.</p>}
      </section>

      <section className="order-panel order-insight-grid">
        <div><span className="insight-label">Highest purchase</span><h2>{stats.highest ? money(stats.highest.total) : "—"}</h2><p>{stats.highest?.products?.[0] || stats.highest?.orderId || "No order total available yet"}</p></div>
        <div><span className="insight-label">Imported data</span><h2>{orders.length ? "Your orders" : "Waiting for import"}</h2><p>Open Amazon.in → Your Orders, capture the visible page with the extension, then import it here.</p></div>
      </section>

      <section className="order-panel">
        <div className="panel-heading"><div><h2>Order history</h2><p className="secondary-text">Product names, dates, totals and detected delivery status</p></div></div>
        {filteredOrders.length ? <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>Order date</th><th>Order / products</th><th>Status</th><th className="amount-cell">Total</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.orderId}><td>{order.date ? new Date(`${order.date}T00:00:00`).toLocaleDateString("en-IN") : "Date unavailable"}</td><td><strong>{order.orderId}</strong><small>{(order.products || []).slice(0, 2).join(", ") || "Product names unavailable"}</small></td><td><span className={`order-status ${order.status === "Delivered" ? "delivered" : order.status === "Cancelled" ? "cancelled" : "pending"}`}>{order.status || "Unknown"}</span></td><td className="amount-cell">{order.total == null ? "—" : money(Number(order.total))}</td></tr>)}</tbody></table></div> : <div className="orders-empty"><div className="empty-icon">▤</div><h3>No Amazon orders imported yet</h3><p>Go to Amazon.in → Your Orders, click the PricePulse extension, capture the visible orders, and import them into this dashboard.</p><a className="btn-primary" href="https://www.amazon.in/gp/your-account/order-history" target="_blank" rel="noreferrer">Open Amazon Your Orders</a></div>}
      </section>
      <p className="privacy-note">Privacy: order data is saved in this browser's local storage. It is not uploaded to a PricePulse server. Only the order information visible on the Amazon page is captured, and Amazon may change its page layout at any time.</p>
    </main>
  );
}

export default AmazonImport;
