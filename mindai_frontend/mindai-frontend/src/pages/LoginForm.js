import React, { useState } from "react";

export default function LoginForm({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          username: email,
          password: password,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("token", data.access_token);
        setMessage("Giriş başarılı");
        onLoginSuccess(); // Giriş başarılıysa üst component'e haber ver
      } else {
        const data = await res.json();
        setMessage(data.detail || "Giriş başarısız");
      }
    } catch (error) {
      console.error("Giriş hatası:", error);
      setMessage("Sunucuya bağlanılamıyor.");
    }
  };

  // Stil objeleri
  const formStyle = {
    background: "white",
    padding: "2rem",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    width: "320px",
    margin: "auto",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 15px",
    marginBottom: "1rem",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "1rem",
    boxSizing: "border-box",
  };

  const inputFocusStyle = {
    outline: "none",
    borderColor: "#4a90e2",
    boxShadow: "0 0 5px #4a90e2",
  };

  const buttonStyle = {
    width: "100%",
    background: "#4a90e2",
    color: "white",
    border: "none",
    padding: "12px",
    fontSize: "1.1rem",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  };

  const buttonHoverStyle = {
    background: "#357ABD",
  };

  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [buttonHovered, setButtonHovered] = useState(false);

  return (
    <form onSubmit={handleLogin} style={formStyle}>
      <h2 style={{ textAlign: "center", marginBottom: "1.5rem", color: "#333" }}>
        Giriş Yap
      </h2>
      <input
        type="email"
        placeholder="E-posta"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={emailFocused ? { ...inputStyle, ...inputFocusStyle } : inputStyle}
        onFocus={() => setEmailFocused(true)}
        onBlur={() => setEmailFocused(false)}
      />
      <input
        type="password"
        placeholder="Şifre"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        style={passwordFocused ? { ...inputStyle, ...inputFocusStyle } : inputStyle}
        onFocus={() => setPasswordFocused(true)}
        onBlur={() => setPasswordFocused(false)}
      />
      <button
        type="submit"
        style={buttonHovered ? { ...buttonStyle, ...buttonHoverStyle } : buttonStyle}
        onMouseEnter={() => setButtonHovered(true)}
        onMouseLeave={() => setButtonHovered(false)}
      >
        Giriş Yap
      </button>
      {message && (
        <p style={{ marginTop: "1rem", textAlign: "center", color: "#666" }}>
          {message}
        </p>
      )}
    </form>
  );
}
