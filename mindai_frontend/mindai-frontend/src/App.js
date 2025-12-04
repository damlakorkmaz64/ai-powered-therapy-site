import React, { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import LoginForm from './pages/LoginForm';
import RegisterForm from './pages/RegisterForm';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setIsLoggedIn(true);
  }, []);

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#f0f4f8',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    padding: '1rem',
    boxSizing: 'border-box',
    flexDirection: 'column',
  };

  const switchTextStyle = {
    marginTop: '1rem',
    color: '#666',
    fontSize: '0.9rem',
    userSelect: 'none',
  };

  const switchButtonStyle = {
    background: 'none',
    border: 'none',
    color: '#4a90e2',
    cursor: 'pointer',
    fontWeight: '600',
    textDecoration: 'underline',
    padding: 0,
    fontSize: '0.9rem',
    marginLeft: '0.3rem',
  };

  if (isLoggedIn) {
    return (
      <div style={{ ...containerStyle, background: '#fff', padding: '2rem' }}>
        <HomePage
          onLogout={() => {
            localStorage.removeItem('token');
            setIsLoggedIn(false);
          }}
        />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {showRegister ? (
        <>
          <RegisterForm />
          <p style={switchTextStyle}>
            Zaten hesabın var mı?
            <button style={switchButtonStyle} onClick={() => setShowRegister(false)}>
              Giriş Yap
            </button>
          </p>
        </>
      ) : (
        <>
          <LoginForm onLoginSuccess={() => setIsLoggedIn(true)} />
          <p style={switchTextStyle}>
            Hesabın yok mu?
            <button style={switchButtonStyle} onClick={() => setShowRegister(true)}>
              Kayıt Ol
            </button>
          </p>
        </>
      )}
    </div>
  );
}
