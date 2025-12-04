import React, { useState } from 'react';
import { analyzeEntry } from '../services/api';

function HomePage() {
  const [text, setText] = useState('');
  const [mood, setMood] = useState(5);
  const [stress, setStress] = useState(5);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showTherapy, setShowTherapy] = useState(false);
  const [therapyInput, setTherapyInput] = useState('');
  const [therapyMessages, setTherapyMessages] = useState([]);
  const [aiResponses, setAiResponses] = useState([]);
  const [therapyLoading, setTherapyLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Lütfen duygu yazısını giriniz.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await analyzeEntry({ text, mood, stress }); 
      setResult(res);
    } catch (err) {
      setError("Analiz sırasında bir hata oluştu.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTherapySubmit = async () => {
    if (!therapyInput.trim()) return;
    setTherapyLoading(true);
    try {
      const response = await fetch('http://localhost:8000/mini_therapy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_input: therapyInput,
          previous_context: result?.emotions?.join(', ') || '',
        }),
      });
      const data = await response.json();

      setTherapyMessages([...therapyMessages, therapyInput]);
      setAiResponses([...aiResponses, data.ai_response]);  
      setTherapyInput('');
    } catch (error) {
      console.error('Therapy error:', error);
    } finally {
      setTherapyLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: 700,
      margin: '2rem auto',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: '#f9f9f9',
      padding: '2rem',
      borderRadius: '16px',
      boxShadow: '0 0 20px rgba(0,0,0,0.1)'
    }}>

      <h1 style={{
        textAlign: 'center',
        color: '#4a90e2',
        marginBottom: '2rem',
        fontSize: '2.5rem'
      }}>MindAI - Duygu Takip</h1>

      {/* Analiz Formu */}
      {!showTherapy && (
        <form onSubmit={handleSubmit} style={{
          backgroundColor: '#fff',
          padding: '2rem',
          borderRadius: '16px',
          boxShadow: '0 0 10px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <textarea
            rows="5"
            placeholder="Bugünkü hislerini yaz..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              padding: '1rem',
              borderRadius: '12px',
              border: '1px solid #ccc',
              fontSize: '1rem',
              resize: 'vertical'
            }}
            disabled={loading}
          />

          <label>Ruh Halin (1-10):
            <input type="range" min="1" max="10" value={mood} onChange={(e) => setMood(Number(e.target.value))} disabled={loading} style={{ width: '100%' }} />
            <span style={{ fontWeight: 'bold' }}> {mood}</span>
          </label>

          <label>Stres Seviyesi (1-10):
            <input type="range" min="1" max="10" value={stress} onChange={(e) => setStress(Number(e.target.value))} disabled={loading} style={{ width: '100%' }} />
            <span style={{ fontWeight: 'bold' }}> {stress}</span>
          </label>

          <button type="submit" disabled={loading} style={{
            padding: '0.75rem',
            backgroundColor: '#4a90e2',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontWeight: 'bold',
            fontSize: '1rem'
          }}>
            {loading ? "Analiz ediliyor..." : "Gönder"}
          </button>

          {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        </form>
      )}

      {/* Analiz Sonucu */}
      {result && !showTherapy && (
        <div style={{
          marginTop: '2rem',
          backgroundColor: '#ffffff',
          padding: '2rem',
          borderRadius: '16px',
          boxShadow: '0 0 10px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#333' }}>Analiz Sonucu:</h3>
          <p><b>Genel Duygu:</b> <span style={{ color: result.sentiment === 'Olumlu' ? 'green' : result.sentiment === 'Olumsuz' ? 'red' : 'orange' }}>{result.sentiment}</span></p>
          <p><b>Duygular:</b> {result.emotions.join(', ')}</p>
          <p><b>Öneriler:</b></p>
          <ul>{result.suggestions.map((s, idx) => <li key={idx}>{s}</li>)}</ul>

          {result.sentiment === 'Olumsuz' && (
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <button onClick={() => setShowTherapy(true)} style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#f39c12',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 'bold',
                fontSize: '1rem'
              }}>
                Destekleyici Mini Terapi Başlat
              </button>
            </div>
          )}
        </div>
      )}

      {/* Terapi */}
      {showTherapy && (
        <div style={{
          marginTop: '2rem',
          padding: '2rem',
          backgroundColor: '#e8f0fe',
          borderRadius: '16px',
          boxShadow: '0 0 15px rgba(0,0,0,0.15)'
        }}>
          <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '1.8rem', color: '#4a90e2' }}>Mini Terapi</h3>

          <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '1rem' }}>
            {therapyMessages.map((msg, idx) => (
              <div key={idx} style={{ marginBottom: '1rem' }}>
                <div style={{
                  backgroundColor: '#c8e6c9',
                  padding: '0.75rem 1rem',
                  borderRadius: '15px 15px 0 15px',
                  maxWidth: '75%',
                  marginLeft: 'auto'
                }}>
                  <b>Sen:</b> {msg}
                </div>
                <div style={{
                  backgroundColor: '#ffffff',
                  padding: '0.75rem 1rem',
                  borderRadius: '15px 15px 15px 0',
                  maxWidth: '75%',
                  marginRight: 'auto',
                  marginTop: '0.5rem',
                  border: '1px solid #ddd'
                }}>
                  <b>MindAI:</b> {aiResponses[idx]}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <textarea
              value={therapyInput}
              onChange={(e) => setTherapyInput(e.target.value)}
              placeholder="Ne düşünüyorsun?"
              rows="2"
              style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', border: '1px solid #ccc' }}
            />
            <button onClick={handleTherapySubmit} disabled={therapyLoading} style={{
              padding: '0.75rem 1rem',
              backgroundColor: '#4a90e2',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 'bold'
            }}>
              {therapyLoading ? "..." : "Gönder"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default HomePage;
