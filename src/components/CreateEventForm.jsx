import React, { useState } from 'react';
import { ArrowLeft, Sparkles, ArrowRight } from 'lucide-react';

export default function CreateEventForm({ onBack, onProceedToCheckout }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Düğün');
  const [date, setDate] = useState('2026-09-12');
  const [welcomeMessage, setWelcomeMessage] = useState(
    'Bu en özel günümüzde çektiğiniz fotoğraf ve tebrik notlarını bizimle paylaştığınız için çok teşekkür ederiz!'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onProceedToCheckout({
      id: `evt-${Date.now()}`,
      title: title.trim(),
      type,
      date,
      welcomeMessage: welcomeMessage.trim(),
      photos: [],
    });
  };

  return (
    <div className="container" style={{ maxWidth: 640, padding: '40px 20px 72px' }}>
      <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Ana Sayfaya Dön
      </button>

      <div className="card">
        <span className="pill" style={{ marginBottom: 12 }}>
          <Sparkles size={14} /> Sınırsız Davetli • Anında QR Teslimatı
        </span>
        <h2 style={{ fontSize: '2.1rem', marginBottom: 8 }}>Etkinlik Albümünüzü Oluşturun</h2>
        <p style={{ color: '#57534e', marginBottom: 24, fontSize: '0.95rem' }}>
          Etkinlik bilgilerinizi girin, ardından paketinizi seçip size özel QR kodunuzu
          ve masa kartınızı hemen teslim alın.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Etkinlik Adı *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Örn: Selin & Emre Düğünü"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Etkinlik Türü</label>
              <select
                className="form-input"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="Düğün">Düğün</option>
                <option value="Nişan">Nişan</option>
                <option value="Kına Gecesi">Kına Gecesi</option>
                <option value="Söz">Söz</option>
                <option value="Doğum Günü">Doğum Günü</option>
                <option value="Mezuniyet">Mezuniyet</option>
                <option value="Kurumsal Davet">Kurumsal Davet</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Etkinlik Tarihi</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Davetlilere Karşılama Mesajı</label>
            <textarea
              className="form-input"
              rows={3}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            Paket Seçimi ve Ödemeye Geç <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
