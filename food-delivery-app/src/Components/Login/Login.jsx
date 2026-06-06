import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { countryCodes } from "./countryCodes";
import "./Login.css";

const Login = ({ onLogin }) => {
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (mobile.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setError("");
    
    try {
      const fullMobile = countryCode + mobile;
      const res = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: fullMobile })
      });
      if (!res.ok) throw new Error('Failed to send OTP');
      setStep(2);
    } catch (err) {
      setError("Error sending OTP. Make sure backend is running.");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 4) {
      setError("Please enter a valid OTP.");
      return;
    }
    setError("");
    
    try {
      const fullMobile = countryCode + mobile;
      const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: fullMobile, otp })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Invalid OTP');
      
      sessionStorage.setItem('token', data.token);
      onLogin(data.user);
      navigate("/home");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-glass-card">
        <h2 className="login-title">
          {step === 1 ? "Welcome Back" : "Verify OTP"}
        </h2>
        <p className="login-subtitle">
          {step === 1
            ? "Enter your mobile number to continue"
            : `We've sent a code to ${mobile}`}
        </p>

        {error && <div className="login-error">{error}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="login-form">
            <div className="input-group">
              <select 
                className="country-code-select" 
                value={countryCode} 
                onChange={(e) => setCountryCode(e.target.value)}
              >
                {countryCodes.map((item, index) => (
                  <option key={index} value={item.code}>
                    {item.country} ({item.code})
                  </option>
                ))}
              </select>
              <input
                type="tel"
                placeholder="Mobile Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="login-input"
                autoFocus
              />
            </div>
            <button type="submit" className="login-button">
              Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="login-form">
            <div className="input-group">
              <input
                type="text"
                placeholder="Enter 4-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="login-input otp-input"
                autoFocus
              />
            </div>
            <button type="submit" className="login-button">
              Verify & Login
            </button>
            <button
              type="button"
              className="login-back-button"
              onClick={() => setStep(1)}
            >
              Back to Mobile Number
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
