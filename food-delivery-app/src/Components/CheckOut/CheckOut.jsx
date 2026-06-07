import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// ─── Utility: load Razorpay checkout script ───────────────────────────────────
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-sdk")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-sdk";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// ─── Component ────────────────────────────────────────────────────────────────
function CheckOut() {
  const location = useLocation();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const { cartItems = [], totalAmount = 0 } = location.state || {};

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [paymentId, setPaymentId] = useState(null);
  const [processing, setProcessing] = useState(false);

  // ── form state ──
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    country: "",
    state: "",
    zip: "",
  });

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));

  useEffect(() => {
    if (!location.state || cartItems.length === 0) {
      navigate("/cart");
    }
  }, [location.state, cartItems, navigate]);

  // ── open Razorpay modal ──
  const initiateRazorpayPayment = async () => {
    setProcessing(true);
    setPaymentFailed(false);

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      alert("Failed to load payment gateway. Please check your connection.");
      setProcessing(false);
      return;
    }

    const amountInPaise = Math.round(totalAmount * 100); // Razorpay uses smallest currency unit

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: amountInPaise,
      currency: "INR",
      name: "Delicious Food",
      description: `Order for ${cartItems.length} item(s)`,
      image: "https://static.vecteezy.com/system/resources/previews/002/001/840/non_2x/food-delivery-service-design-vector.jpg",
      handler: function (response) {
        // ✅ Payment succeeded
        setPaymentId(response.razorpay_payment_id);
        setOrderPlaced(true);
        setProcessing(false);
        localStorage.removeItem("cartItems");
        window.dispatchEvent(new Event("cartCleared"));
        setTimeout(() => navigate("/home"), 4000);
      },
      prefill: {
        name: `${form.firstName} ${form.lastName}`.trim(),
        email: form.email,
        contact: form.phone,
      },
      notes: {
        address: form.address,
        city: form.state,
        zip: form.zip,
      },
      theme: {
        color: "#f97316", // brand orange
      },
      modal: {
        ondismiss: () => {
          setPaymentFailed(true);
          setProcessing(false);
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.on("payment.failed", (response) => {
      console.error("Payment failed:", response.error);
      setPaymentFailed(true);
      setProcessing(false);
    });

    razorpay.open();
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!formRef.current.reportValidity()) {
      formRef.current.classList.add("was-validated");
      return;
    }
    initiateRazorpayPayment();
  };

  // ─── Success Screen ─────────────────────────────────────────────────────────
  if (orderPlaced) {
    return (
      <div className="checkout-success-wrapper">
        <div className="checkout-success-card">
          <div className="success-icon-ring">
            <svg viewBox="0 0 52 52" className="success-checkmark">
              <circle className="success-circle" cx="26" cy="26" r="25" fill="none" />
              <path className="success-check" fill="none" d="M14 27 l8 8 16-16" />
            </svg>
          </div>
          <h2 className="success-title">Payment Successful! 🎉</h2>
          <p className="success-sub">Your order is confirmed and on its way.</p>
          {paymentId && (
            <p className="success-pid">
              Payment ID: <span>{paymentId}</span>
            </p>
          )}
          <div className="success-summary">
            {cartItems.map((item, i) => (
              <div key={i} className="success-item">
                <span>{item.name} × {item.quantity || 1}</span>
                <span>₹{item.price * (item.quantity || 1)}</span>
              </div>
            ))}
            <div className="success-total">
              <span>Total Paid</span>
              <span>₹{totalAmount}</span>
            </div>
          </div>
          <p className="success-redirect">Redirecting to Home in a few seconds…</p>
        </div>
      </div>
    );
  }

  // ─── Main Checkout UI ────────────────────────────────────────────────────────
  return (
    <>
      {/* ── inline styles scoped to checkout ── */}
      <style>{`
        /* ===== Page wrapper ===== */
        .checkout-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
          padding: 2.5rem 1rem 4rem;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }

        /* ===== Header area ===== */
        .checkout-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }
        .checkout-header img {
          width: 130px;
          height: 130px;
          object-fit: cover;
          border-radius: 50%;
          border: 4px solid #f97316;
          box-shadow: 0 8px 30px rgba(249,115,22,.35);
          margin-bottom: 1rem;
        }
        .checkout-header h2 {
          font-size: 2rem;
          font-weight: 800;
          background: linear-gradient(90deg, #ea580c, #f97316);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
        }
        .checkout-header p { color: #78716c; margin-top: .4rem; }

        /* ===== Grid ===== */
        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 1.7fr;
          gap: 2rem;
          max-width: 960px;
          margin: 0 auto;
        }
        @media (max-width: 768px) {
          .checkout-grid { grid-template-columns: 1fr; }
        }

        /* ===== Card shell ===== */
        .co-card {
          background: #fff;
          border-radius: 20px;
          padding: 1.8rem;
          box-shadow: 0 4px 30px rgba(0,0,0,.08);
        }
        .co-card-title {
          font-size: 1rem;
          font-weight: 700;
          color: #f97316;
          text-transform: uppercase;
          letter-spacing: .08em;
          margin-bottom: 1.2rem;
          padding-bottom: .6rem;
          border-bottom: 2px dashed #fed7aa;
          display: flex;
          align-items: center;
          gap: .5rem;
        }

        /* ===== Order summary ===== */
        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: .65rem 0;
          border-bottom: 1px solid #fef3c7;
          font-size: .92rem;
        }
        .order-item:last-child { border-bottom: none; }
        .order-item-name { color: #292524; font-weight: 600; }
        .order-item-qty  { color: #a8a29e; font-size: .8rem; }
        .order-item-price { color: #ea580c; font-weight: 700; }
        .order-total {
          margin-top: 1rem;
          padding: .85rem 1rem;
          background: linear-gradient(90deg, #fff7ed, #ffedd5);
          border-radius: 12px;
          display: flex;
          justify-content: space-between;
          font-weight: 800;
          font-size: 1.1rem;
          color: #292524;
        }
        .order-total span:last-child { color: #f97316; }

        /* ===== Form inputs ===== */
        .form-section-title {
          font-size: .8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .1em;
          color: #a8a29e;
          margin: 1.4rem 0 .8rem;
        }
        .form-row-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: .8rem;
        }
        .form-row-grid.cols-3 { grid-template-columns: 1fr 1fr 1fr; }
        .form-row-grid.full   { grid-template-columns: 1fr; }
        @media (max-width: 480px) {
          .form-row-grid, .form-row-grid.cols-3 { grid-template-columns: 1fr; }
        }
        .co-input-group { display: flex; flex-direction: column; gap: .3rem; }
        .co-input-group label {
          font-size: .78rem;
          font-weight: 600;
          color: #57534e;
          text-transform: uppercase;
          letter-spacing: .06em;
        }
        .co-input-group input,
        .co-input-group select {
          padding: .65rem 1rem;
          border: 1.5px solid #e7e5e4;
          border-radius: 10px;
          font-size: .9rem;
          color: #292524;
          background: #fafaf9;
          transition: border-color .2s, box-shadow .2s;
          outline: none;
          width: 100%;
        }
        .co-input-group input:focus,
        .co-input-group select:focus {
          border-color: #f97316;
          box-shadow: 0 0 0 3px rgba(249,115,22,.18);
          background: #fff;
        }
        .co-input-group input:invalid:not(:placeholder-shown),
        .needs-validated .co-input-group input:invalid,
        .needs-validated .co-input-group select:invalid {
          border-color: #ef4444;
        }

        /* ===== Razorpay button ===== */
        .rzp-btn {
          width: 100%;
          padding: 1rem;
          margin-top: 1.6rem;
          background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
          color: #fff;
          font-size: 1.05rem;
          font-weight: 800;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          letter-spacing: .04em;
          box-shadow: 0 6px 20px rgba(234,88,12,.45);
          transition: transform .18s, box-shadow .18s, opacity .18s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: .6rem;
        }
        .rzp-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(234,88,12,.55);
        }
        .rzp-btn:active:not(:disabled) { transform: translateY(0); }
        .rzp-btn:disabled { opacity: .7; cursor: not-allowed; }

        /* spinner inside button */
        .rzp-spinner {
          width: 18px; height: 18px;
          border: 2.5px solid rgba(255,255,255,.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin .7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ===== Secure badge ===== */
        .secure-badge {
          text-align: center;
          font-size: .75rem;
          color: #a8a29e;
          margin-top: .8rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: .35rem;
        }
        .secure-badge svg { color: #22c55e; }

        /* ===== Failure alert ===== */
        .pay-fail-alert {
          margin-top: 1rem;
          padding: .8rem 1rem;
          background: #fef2f2;
          border: 1.5px solid #fca5a5;
          border-radius: 10px;
          color: #dc2626;
          font-size: .88rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: .5rem;
        }

        /* ===== Success screen ===== */
        .checkout-success-wrapper {
          min-height: 100vh;
          background: linear-gradient(135deg, #fff7ed, #ffedd5);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }
        .checkout-success-card {
          background: #fff;
          border-radius: 24px;
          padding: 3rem 2.5rem;
          max-width: 480px;
          width: 100%;
          text-align: center;
          box-shadow: 0 8px 40px rgba(0,0,0,.1);
        }
        .success-icon-ring {
          width: 90px; height: 90px;
          margin: 0 auto 1.5rem;
        }
        .success-checkmark { width: 90px; height: 90px; }
        .success-circle {
          stroke: #22c55e;
          stroke-width: 2;
          stroke-dasharray: 166;
          stroke-dashoffset: 166;
          animation: stroke .6s ease forwards;
        }
        .success-check {
          stroke: #22c55e;
          stroke-width: 3;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: stroke .4s .6s ease forwards;
        }
        @keyframes stroke { to { stroke-dashoffset: 0; } }
        .success-title { font-size: 1.8rem; font-weight: 800; color: #292524; margin-bottom: .4rem; }
        .success-sub   { color: #78716c; font-size: .95rem; }
        .success-pid   { font-size: .78rem; color: #a8a29e; margin-top: .3rem; }
        .success-pid span { font-weight: 700; color: #f97316; }
        .success-summary {
          background: #fff7ed;
          border-radius: 14px;
          padding: 1rem 1.2rem;
          margin: 1.5rem 0;
          text-align: left;
        }
        .success-item {
          display: flex;
          justify-content: space-between;
          padding: .4rem 0;
          font-size: .88rem;
          color: #57534e;
          border-bottom: 1px solid #fed7aa;
        }
        .success-item:last-child { border-bottom: none; }
        .success-total {
          display: flex;
          justify-content: space-between;
          margin-top: .8rem;
          font-weight: 800;
          font-size: 1rem;
          color: #292524;
        }
        .success-total span:last-child { color: #f97316; }
        .success-redirect { font-size: .8rem; color: #a8a29e; margin-top: .5rem; }

        /* ===== Razorpay logo badge in card ===== */
        .rzp-logo-badge {
          display: inline-flex;
          align-items: center;
          gap: .4rem;
          background: #f5f3ff;
          border: 1px solid #ddd6fe;
          border-radius: 8px;
          padding: .35rem .75rem;
          font-size: .78rem;
          font-weight: 700;
          color: #5b21b6;
          margin-bottom: 1rem;
        }
      `}</style>

      <div className="checkout-page">
        {/* ── Header ── */}
        <div className="checkout-header">
          <img
            src="https://static.vecteezy.com/system/resources/previews/002/001/840/non_2x/food-delivery-service-design-vector.jpg"
            alt="Food Delivery"
          />
          <h2>Checkout</h2>
          <p>Review your cart and complete payment securely via Razorpay.</p>
        </div>

        <div className="checkout-grid">
          {/* ── Order Summary ── */}
          <div className="co-card">
            <div className="co-card-title">
              🛒 Your Order
              <span style={{ marginLeft: "auto", background: "#f97316", color: "#fff", borderRadius: "50%", width: "22px", height: "22px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".8rem", fontWeight: 800 }}>
                {cartItems.length}
              </span>
            </div>
            {cartItems.map((item, i) => (
              <div key={i} className="order-item">
                <div>
                  <div className="order-item-name">{item.name}</div>
                  <div className="order-item-qty">Qty: {item.quantity || 1}</div>
                </div>
                <div className="order-item-price">₹{item.price * (item.quantity || 1)}</div>
              </div>
            ))}
            <div className="order-total">
              <span>Total</span>
              <span>₹{totalAmount}</span>
            </div>
          </div>

          {/* ── Billing Form ── */}
          <div className="co-card">
            <div className="rzp-logo-badge">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#5b21b6"><path d="M19.99 5H4L9.01 12.5l-2.5 6.5H19L15.5 12.5 19.99 5z"/></svg>
              Secured by Razorpay
            </div>

            <div className="co-card-title">📋 Billing Details</div>

            <form
              ref={formRef}
              noValidate
              onSubmit={handlePlaceOrder}
            >
              {/* Name row */}
              <p className="form-section-title">Personal Info</p>
              <div className="form-row-grid">
                <div className="co-input-group">
                  <label htmlFor="firstName">First Name *</label>
                  <input id="firstName" type="text" placeholder="John" value={form.firstName} onChange={handleChange} required />
                </div>
                <div className="co-input-group">
                  <label htmlFor="lastName">Last Name *</label>
                  <input id="lastName" type="text" placeholder="Doe" value={form.lastName} onChange={handleChange} required />
                </div>
              </div>

              {/* Contact row */}
              <div className="form-row-grid" style={{ marginTop: ".8rem" }}>
                <div className="co-input-group">
                  <label htmlFor="email">Email *</label>
                  <input id="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
                </div>
                <div className="co-input-group">
                  <label htmlFor="phone">Phone *</label>
                  <input id="phone" type="tel" placeholder="9876543210" value={form.phone} onChange={handleChange} pattern="[0-9]{10,15}" required />
                </div>
              </div>

              {/* Address */}
              <p className="form-section-title" style={{ marginTop: "1.2rem" }}>Delivery Address</p>
              <div className="form-row-grid full">
                <div className="co-input-group">
                  <label htmlFor="address">Street Address *</label>
                  <input id="address" type="text" placeholder="123 Main Street" value={form.address} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row-grid cols-3" style={{ marginTop: ".8rem" }}>
                <div className="co-input-group">
                  <label htmlFor="country">Country *</label>
                  <select id="country" value={form.country} onChange={handleChange} required>
                    <option value="">Choose…</option>
                    <option value="IN">India</option>
                  </select>
                </div>
                <div className="co-input-group">
                  <label htmlFor="state">State *</label>
                  <select id="state" value={form.state} onChange={handleChange} required>
                    <option value="">Choose…</option>
                    <option>Andhra Pradesh</option>
                    <option>Karnataka</option>
                    <option>Maharashtra</option>
                    <option>Tamil Nadu</option>
                    <option>Telangana</option>
                    <option>Delhi</option>
                    <option>Uttar Pradesh</option>
                    <option>Gujarat</option>
                    <option>Rajasthan</option>
                    <option>West Bengal</option>
                  </select>
                </div>
                <div className="co-input-group">
                  <label htmlFor="zip">PIN Code *</label>
                  <input id="zip" type="text" placeholder="560001" value={form.zip} onChange={handleChange} pattern="[0-9]{6}" required />
                </div>
              </div>

              {/* Payment failure notice */}
              {paymentFailed && (
                <div className="pay-fail-alert">
                  ❌ Payment was cancelled or failed. Please try again.
                </div>
              )}

              {/* Pay Button */}
              <button className="rzp-btn" type="submit" disabled={processing}>
                {processing ? (
                  <>
                    <span className="rzp-spinner" />
                    Opening Payment…
                  </>
                ) : (
                  <>
                    🔒 Pay ₹{totalAmount} with Razorpay
                  </>
                )}
              </button>

              <div className="secure-badge">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
                256-bit SSL encrypted · 100% secure payment
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default CheckOut;
