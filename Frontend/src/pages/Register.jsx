import React, { useState } from "react";
import "./Register.css";

function Icon({ size = 20, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function Register({ onNavigate }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  }

  function validateForm() {
    if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2)
      return "First Name and Last Name must contain at least 2 characters.";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return "Please enter a valid email address.";

    if (form.password.length < 8)
      return "Password must contain at least 8 characters.";

    if (!/[0-9]/.test(form.password))
      return "Password must contain at least one number.";

    if (!/[^A-Za-z0-9]/.test(form.password))
      return "Password must contain at least one symbol.";

    if (form.password !== form.confirmPassword)
      return "Password and Confirm Password do not match.";

    return "";
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`;

      const response = await fetch(
        "http://localhost:8000/api/accounts/register/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: form.email.trim(),
            name: fullName,
            email: form.email.trim(),
            password: form.password,
            confirm_password: form.confirmPassword,
            role: form.role,
          }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        setSuccess("Account created successfully. Please login.");
        setForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          confirmPassword: "",
          role: "customer",
        });
        setShowPassword(false);
        setShowConfirmPassword(false);
      } else {
        setError(
          data.detail ||
            data.email?.[0] ||
            data.username?.[0] ||
            data.password?.[0] ||
            data.role?.[0] ||
            "Registration failed. Please check your details.",
        );
      }
    } catch {
      setError(
        "Unable to connect to server. Please ensure backend server is running.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login register">
      <div className="login-left">
        <h1>Customer Support CRM</h1>
        <p>Create your account and connect with our customer support team.</p>
        <ul>
          <li>✓ Easy customer support management</li>
          <li>✓ Track support requests</li>
          <li>✓ Stay connected with your team</li>
        </ul>
      </div>

      <div className="login-right register-right">
        <form className="login-card register-card" onSubmit={handleRegister}>
          <div className="login-logo">
            <span className="register-logo-icon">+</span>
          </div>

          <h2>Create Account</h2>
          <p className="login-sub">Register to access the support CRM</p>

          {error && <p className="login-error">{error}</p>}
          {success && <p className="register-success">{success}</p>}

          <label>
            First Name <span className="required">*</span>
          </label>
            <div className="input-box">
              <span className="input-icon">
                <Icon size={18}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </Icon>
              </span>
              <input
                type="text"
                name="firstName"
                placeholder="Enter first name"
                value={form.firstName}
                onChange={handleChange}
                required
              />
            </div>

          <label>
            Last Name <span className="required">*</span>
          </label>
          <div className="input-box">
            <span className="input-icon">
              <Icon size={18}>
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </Icon>
            </span>
            <input
              type="text"
              name="lastName"
              placeholder="Enter last name"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <label>
            Email Address <span className="required">*</span>
          </label>
          <div className="input-box">
            <span className="input-icon">
              <Icon size={18}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </Icon>
            </span>
            <input
              type="email"
              name="email"
              placeholder="example@gmail.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>
            Password <span className="required">*</span>
          </label>
          <div className="input-box">
            <span className="input-icon">
              <Icon size={18}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </Icon>
            </span>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
            />
            <button
              type="button"
              className="eye-btn"
              aria-label="Show or hide password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <Icon>
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </Icon>
              ) : (
                <Icon>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </Icon>
              )}
            </button>
          </div>

          <p className="password-hint">
            Minimum 8 characters, at least one number and one symbol.
          </p>

          <label>
            Confirm Password <span className="required">*</span>
          </label>
          <div className="input-box">
            <span className="input-icon">
              <Icon size={18}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </Icon>
            </span>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="eye-btn"
              aria-label="Show or hide password"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <Icon>
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </Icon>
              ) : (
                <Icon>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </Icon>
              )}
            </button>
          </div>

          <label>
            Select Role <span className="required">*</span>
          </label>
          <div className="input-box">
            <span className="input-icon">
              <Icon size={18}>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
              </Icon>
            </span>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              required
            >
              <option value="customer">Customer</option>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <p className="register-link">
            Already have an account?{" "}
            <button type="button" onClick={() => onNavigate("login")}>
              Login here
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
