import React, { useState } from "react";

export default function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [buttonHovered, setButtonHovered] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        setMessage("Kayıt başarılı! Giriş yapabilirsiniz.");
      } else {
        const data = await res.json();
        setMessage(data.detail || "Kayıt başarısız");
      }
    } catch (err) {
      console.error("Kayıt hatası:", err);
      setMessage("Sunucuya bağlanılamıyor.");
    }
  };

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
    transition: "border-color 0.3s ease, box-shadow 0.3s ease",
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

  const messageStyle = {
    marginTop: "1rem",
    textAlign: "center",
    color: message.includes("başarılı") ? "green" : "#d33",
    fontWeight: "600",
  };

  return (
    <form onSubmit={handleRegister} style={formStyle}>
      <h2 style={{ textAlign: "center", marginBottom: "1.5rem", color: "#333" }}>
        Kayıt Ol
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
        Kayıt Ol
      </button>
      {message && <p style={messageStyle}>{message}</p>}
    </form>
  );
}
