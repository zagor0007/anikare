import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, ShieldCheck, X } from 'lucide-react';
import { supabase, loginHostByEvent } from '../lib/supabase';

export default function HostLoginModal({ events, onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login'); // login | reset
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (supabase) {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          cleanedEmail,
          { redirectTo: window.location.origin }
        );
        if (resetErr) {
          setError('Sıfırlama bağlantısı gönderilemedi: ' + resetErr.message);
          setLoading(false);
          return;
        }
      }
      setResetSent(true);
    } catch {
      setError('Bir hata oluştu, lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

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
      const cloudRes = await loginHostByEvent(cleanedEmail, password);
      if (cloudRes.ok) {
        onLoginSuccess(cloudRes.eventId, cleanedEmail);
        return;
      }

      // Only check localStorage when Supabase is NOT configured
      if (!supabase) {
        const localMatch = events.find(
          (ev) =>
            ev.ownerEmail &&
            ev.ownerEmail.toLowerCase() === cleanedEmail &&
            (!ev.ownerPasswordHash || ev.ownerPasswordHash === cloudRes.passHash)
        );
        if (localMatch) {
          onLoginSuccess(localMatch.id, cleanedEmail);
          return;
        }
      }

      setError(
        cloudRes.reason === 'wrong_password'
          ? 'Şifreniz hatalı. Lütfen kontrol edip tekrar deneyin.'
          : 'Bu e-posta adresine kayıtlı bir albüm bulunamadı.'
      );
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

        {mode === 'reset' ? (
          <form onSubmit={handleResetPassword}>
            <p style={{ color: '#57534e', fontSize: '0.92rem', marginBottom: 18 }}>
              Kayıtlı e-posta adresinizi yazın; şifrenizi yenilemeniz için size
              güvenli bir bağlantı gönderelim.
            </p>
            {resetSent ? (
              <div
                style={{
                  background: '#e5f0eb',
                  color: '#2c4c40',
                  padding: '12px 14px',
                  borderRadius: 12,
                  fontSize: '0.88rem',
                  marginBottom: 16,
                }}
              >
                <strong>{email}</strong> adresine şifre yenileme bağlantısı gönderildi.
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">E-posta Adresiniz</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="ornek@eposta.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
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
                  {loading ? 'Gönderiliyor...' : 'Şifre Yenileme Bağlantısı Gönder'}
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', marginTop: 10 }}
              onClick={() => {
                setMode('login');
                setResetSent(false);
                setError('');
              }}
            >
              Giriş Ekranına Dön
            </button>
          </form>
        ) : (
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

          <button
            type="button"
            style={{
              width: '100%',
              marginTop: 12,
              fontSize: '0.85rem',
              color: '#8f6c30',
              fontWeight: 600,
              textAlign: 'center',
            }}
            onClick={() => {
              setMode('reset');
              setError('');
            }}
          >
            Şifremi Unuttum
          </button>
        </form>
        )}
      </div>
    </div>
  );
}
