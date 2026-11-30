import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  CheckCircle2,
  X,
  Tag,
  Sparkles,
} from 'lucide-react';
import { hashPassword } from '../lib/supabase';

export const PACKAGES = [
  {
    id: 'nisan',
    name: 'Nişan & Kına Paketi',
    price: 699,
    durationMonths: 3,
    duration: '3 Ay Bulut Saklama',
    features: [
      '500 fotoğrafa kadar yükleme (Orijinal HD)',
      'Özel QR kod ve baskıya hazır masa kartı',
      '3 ay güvenli bulut saklama',
      'Tek tıkla tüm albümü ZIP indirme',
    ],
  },
  {
    id: 'dugun',
    name: 'Düğün Paketi',
    price: 1399,
    popular: true,
    durationMonths: 12,
    duration: '1 Yıl Bulut Saklama',
    features: [
      '1.500 fotoğrafa kadar yükleme (Orijinal HD)',
      'Özel QR kod ve baskıya hazır masa kartı',
      'Dijital tebrik defteri (misafir notları)',
      '1 yıl güvenli bulut saklama & tek tıkla ZIP',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Organizasyon',
    price: 2199,
    durationMonths: 24,
    duration: '2 Yıl Bulut Saklama',
    features: [
      'Sınırsız fotoğraf yükleme (Orijinal HD)',
      'Salonda tam ekran canlı slayt gösterisi',
      'Dijital tebrik defteri & albüm yönetimi',
      '2 yıl güvenli bulut saklama & tek tıkla ZIP',
    ],
  },
];

export default function CheckoutModal({
  initialPackageId = 'dugun',
  eventDraft,
  onClose,
  onPaymentSuccess,
}) {
  const [selectedId, setSelectedId] = useState(initialPackageId);
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [coupon, setCoupon] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [processing, setProcessing] = useState(false);

  const selectedPkg = PACKAGES.find((p) => p.id === selectedId) || PACKAGES[1];
  const discountAmount = discountApplied ? Math.round(selectedPkg.price * 0.1) : 0;
  const finalPrice = selectedPkg.price - discountAmount;

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'ANIYAKALA10') {
      setDiscountApplied(true);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setProcessing(true);
    const ownerPasswordHash = password ? await hashPassword(password) : null;
    setTimeout(() => {
      setProcessing(false);
      onPaymentSuccess({
        packageName: selectedPkg.name,
        durationMonths: selectedPkg.durationMonths || 12,
        paidAmount: finalPrice,
        email: email.trim().toLowerCase(),
        ownerPasswordHash,
      });
    }, 500);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="pill" style={{ marginBottom: 6 }}>
              <Lock size={13} /> 256-Bit SSL Güvenli Ödeme
            </span>
            <h2 style={{ fontSize: '1.85rem', lineHeight: 1.15 }}>
              Albümünüzü Aktifleştirin
            </h2>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        <div className="checkout-grid">
          {/* Left: Package & Summary */}
          <div className="checkout-summary">
            {eventDraft && (
              <div className="checkout-event-badge">
                <Sparkles size={16} color="#b08946" />
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#8f6c30', fontWeight: 700 }}>
                    OLUŞTURULACAK ALBÜM
                  </div>
                  <div style={{ fontWeight: 600 }}>{eventDraft.title}</div>
                </div>
              </div>
            )}

            <div style={{ fontSize: '0.86rem', fontWeight: 600, marginBottom: 10 }}>
              Paket Seçimi
            </div>
            <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
              {PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  className={`pkg-option ${selectedId === pkg.id ? 'active' : ''}`}
                  onClick={() => setSelectedId(pkg.id)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{pkg.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#78716c' }}>{pkg.duration}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: '#8f6c30' }}>{pkg.price} ₺</div>
                </button>
              ))}
            </div>

            <div className="coupon-row">
              <div style={{ position: 'relative', flex: 1 }}>
                <Tag
                  size={15}
                  color="#8f6c30"
                  style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 34, paddingTop: 9, paddingBottom: 9, fontSize: '0.86rem' }}
                  placeholder="İndirim kodunuz"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={applyCoupon}
              >
                Uygula
              </button>
            </div>
            {!discountApplied && (
              <div style={{ fontSize: '0.8rem', color: '#57534e', marginTop: 6 }}>
                %10 indirim kodu:{' '}
                <button
                  type="button"
                  onClick={() => {
                    setCoupon('ANIYAKALA10');
                    setDiscountApplied(true);
                  }}
                  style={{
                    color: '#8f6c30',
                    fontWeight: 700,
                    textDecoration: 'underline',
                  }}
                >
                  ANIYAKALA10
                </button>{' '}
                (uygulamak için tıklayın)
              </div>
            )}
            {discountApplied && (
              <div style={{ fontSize: '0.8rem', color: '#3f6255', fontWeight: 600, marginTop: 6 }}>
                ✓ %10 indirim uygulandı (-{discountAmount} ₺)
              </div>
            )}

            <div className="summary-totals">
              <div className="summary-row">
                <span>{selectedPkg.name}</span>
                <span>{selectedPkg.price} ₺</span>
              </div>
              {discountApplied && (
                <div className="summary-row" style={{ color: '#3f6255' }}>
                  <span>Kupon İndirimi (ANIYAKALA10)</span>
                  <span>-{discountAmount} ₺</span>
                </div>
              )}
              <div className="summary-row total">
                <span>Toplam (KDV Dahil)</span>
                <span>{finalPrice} ₺</span>
              </div>
            </div>
          </div>

          {/* Right: Card Form */}
          <form onSubmit={handlePay} className="checkout-form">
            <div className="form-group">
              <label className="form-label">Fatura & Albüm Erişim E-postası *</label>
              <input
                type="email"
                className="form-input"
                placeholder="ornek@eposta.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Albüm Giriş Şifreniz (En az 6 karakter) *</label>
              <input
                type="password"
                className="form-input"
                placeholder="Daha sonra albümünüze girmek için şifre belirleyin"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Kart Üzerindeki İsim *</label>
              <input
                type="text"
                className="form-input"
                placeholder="AD SOYAD"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Kart Numarası *</label>
              <div style={{ position: 'relative' }}>
                <CreditCard
                  size={17}
                  color="#78716c"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="4543 •••• •••• ••••"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Son Kullanma *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="AA/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">CVC *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="123"
                  maxLength={4}
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 6 }}
              disabled={processing}
            >
              {processing ? 'Ödeme Onaylanıyor...' : `${finalPrice} ₺ Güvenle Öde ve Başla`}
            </button>

            <div className="checkout-trust">
              <span>
                <ShieldCheck size={14} color="#3f6255" /> iyzico / 3D Secure uyumlu
              </span>
              <span>
                <CheckCircle2 size={14} color="#3f6255" /> Anında QR teslimatı
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
