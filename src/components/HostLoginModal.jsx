import React, { useState } from 'react';
import { Mail, ArrowRight, ShieldCheck, X, CheckCircle2, KeyRound } from 'lucide-react';

export default function HostLoginModal({ events, onClose, onLoginSuccess }) {
  const [step, setStep] = useState('email'); // email | code
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSendCode = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    setError('');
    setStep('code');
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (code.trim().length < 4) {
      setError('Lütfen 6 haneli doğrulama kodunu girin.');
      return;
    }
    const normalized = email.trim().toLowerCase();
    const matched = events.find(
      (ev) => ev.ownerEmail && ev.ownerEmail.toLowerCase() === normalized
    );
    onLoginSuccess(matched ? matched.id : events[0]?.id, normalized);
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
              Ödeme sırasında kullandığınız e-posta adresini yazın. Şifre gerekmeden
              tek kullanımlık giriş kodunuzu gönderelim.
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

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Giriş Kodu Gönder <ArrowRight size={17} />
            </button>

            <div
              style={{
                marginTop: 14,
                padding: '10px 12px',
                borderRadius: 10,
                background: '#faf7f2',
                fontSize: '0.82rem',
                color: '#57534e',
                textAlign: 'center',
              }}
            >
              Demo albümü görmek için herhangi bir e-posta yazıp devam edebilirsiniz.
            </div>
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
                <strong>{email}</strong> adresine giriş kodu gönderildi.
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

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Albümüme Giriş Yap
            </button>

            <div style={{ textAlign: 'center', marginTop: 12, fontSize: '0.8rem', color: '#78716c' }}>
              Önizleme modu: Herhangi bir 6 rakam (ör. <strong>123456</strong>) ile giriş yapabilirsiniz.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
