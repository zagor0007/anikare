import React, { useState } from 'react';
import { Mail, ArrowRight, ShieldCheck, X, CheckCircle2, KeyRound } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function HostLoginModal({ events, onClose, onLoginSuccess }) {
  const [step, setStep] = useState('email'); // email | code
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendCode = async (e) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      setError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (supabase) {
        const { error: otpErr } = await supabase.auth.signInWithOtp({
          email: cleaned,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: window.location.origin,
          },
        });
        if (otpErr) {
          setError('Kod gönderilemedi: ' + otpErr.message);
          setLoading(false);
          return;
        }
      }
      setStep('code');
    } catch {
      setError('Bağlantı hatası oluştu, lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    const cleanedCode = code.trim();
    if (cleanedCode.length < 6) {
      setError('Lütfen e-postanıza gelen 6 haneli kodu girin.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (supabase) {
        const { error: verifyErr } = await supabase.auth.verifyOtp({
          email: cleanedEmail,
          token: cleanedCode,
          type: 'email',
        });
        if (verifyErr) {
          setError('Kod hatalı veya süresi dolmuş. Lütfen tekrar kontrol edin.');
          setLoading(false);
          return;
        }
      }

      const matched = events.find(
        (ev) => ev.ownerEmail && ev.ownerEmail.toLowerCase() === cleanedEmail
      );
      onLoginSuccess(matched ? matched.id : events[0]?.id, cleanedEmail);
    } catch {
      setError('Doğrulama sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 460 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ marginBottom: 18 }}>
          <div>
            <span className="pill" style={{ marginBottom: 6 }}>
              <ShieldCheck size={13} /> Güvenli Ev Sahibi Girişi
            </span>
            <h2 style={{ fontSize: '1.8rem', lineHeight: 1.15 }}>
              Albümünüze Ulaşın
            </h2>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleSendCode}>
            <p style={{ color: '#57534e', fontSize: '0.92rem', marginBottom: 18 }}>
              Ödeme sırasında kullandığınız e-posta adresini yazın. E-postanıza
              gerçek tek kullanımlık 6 haneli giriş kodu göndereceğiz.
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
              {loading ? 'Kod Gönderiliyor...' : 'E-postama Giriş Kodu Gönder'}{' '}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: '#e5f0eb',
                color: '#2c4c40',
                padding: '10px 12px',
                borderRadius: 10,
                fontSize: '0.84rem',
                marginBottom: 16,
              }}
            >
              <CheckCircle2 size={16} />
              <span>
                <strong>{email}</strong> adresine giriş bağlantısı gönderildi. Mailinizdeki
                <strong> "Log In"</strong> linkine tıklayarak doğrudan albümünüze girebilirsiniz.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">6 Haneli Doğrulama Kodu</label>
              <div style={{ position: 'relative' }}>
                <KeyRound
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
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 38, letterSpacing: '0.2em', fontWeight: 700 }}
                  placeholder="123456"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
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
              {loading ? 'Doğrulanıyor...' : 'Kodu Onayla ve Giriş Yap'}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', marginTop: 10 }}
              onClick={() => {
                setStep('email');
                setCode('');
                setError('');
              }}
            >
              Farklı E-posta Kullan
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
