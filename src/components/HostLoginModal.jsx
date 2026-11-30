import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, ShieldCheck, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function HostLoginModal({ events, onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || password.length < 6) {
      setError('Lütfen e-posta adresinizi ve en az 6 karakterli şifrenizi girin.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (supabase) {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanedEmail,
          password,
        });
        if (signInErr) {
          setError('E-posta veya şifre hatalı. Lütfen kontrol edip tekrar deneyin.');
          setLoading(false);
          return;
        }
      }

      const matched = events.find(
        (ev) => ev.ownerEmail && ev.ownerEmail.toLowerCase() === cleanedEmail
      );
      onLoginSuccess(matched ? matched.id : events[0]?.id, cleanedEmail);
    } catch {
      setError('Giriş yapılırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 450 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ marginBottom: 18 }}>
          <div>
            <span className="pill" style={{ marginBottom: 6 }}>
              <ShieldCheck size={13} /> Güvenli Ev Sahibi Girişi
            </span>
            <h2 style={{ fontSize: '1.8rem', lineHeight: 1.15 }}>
              Albümünüze Giriş Yapın
            </h2>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <p style={{ color: '#57534e', fontSize: '0.92rem', marginBottom: 18 }}>
            Albüm oluştururken belirlediğiniz e-posta ve şifre ile ister
            bilgisayarınızdan ister telefonunuzdan anında giriş yapın.
          </p>

          <div className="form-group">
            <label className="form-label">E-posta Adresiniz</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={17}
                color="#8f6c30"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="ornek@eposta.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Şifreniz</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={17}
                color="#8f6c30"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="••••••••"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div style={{ color: '#dc2626', fontSize: '0.84rem', marginBottom: 12 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Giriş Yapılıyor...' : 'Albümüme Giriş Yap'}{' '}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
}
