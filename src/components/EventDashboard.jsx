import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import JSZip from 'jszip';
import {
  Download,
  Camera,
  Trash2,
  Share2,
  Check,
  ArrowLeft,
  Image as ImageIcon,
  Printer,
} from 'lucide-react';

export default function EventDashboard({
  event,
  onBack,
  onOpenGuestView,
  onDeletePhoto,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const guestUrl = `${window.location.origin}${window.location.pathname}?event=${encodeURIComponent(
    event.id
  )}&mode=guest`;

  useEffect(() => {
    QRCode.toDataURL(guestUrl, {
      width: 260,
      margin: 2,
      color: { dark: '#1c1917', light: '#ffffff' },
    }).then(setQrDataUrl);
  }, [guestUrl]);

  const copyLink = () => {
    navigator.clipboard?.writeText(guestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTableCard = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1260;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#faf7f2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Gold border
    ctx.strokeStyle = '#b08946';
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    // Header text
    ctx.fillStyle = '#8f6c30';
    ctx.font = '600 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(event.type.toUpperCase() + ' HATIRASI', 450, 145);

    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(event.title, 450, 225);

    ctx.fillStyle = '#57534e';
    ctx.font = '400 26px sans-serif';
    ctx.fillText('Çektiğiniz fotoğraf ve tebrik notlarını', 450, 295);
    ctx.fillText('bizimle paylaşmak için QR kodu okutun!', 450, 335);

    // QR Image
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(245, 390, 410, 410);
      ctx.drawImage(qrImg, 270, 415, 360, 360);

      ctx.fillStyle = '#3f6255';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('Uygulama indirmeden • 5 saniyede yükleyin', 450, 880);

      ctx.fillStyle = '#78716c';
      ctx.font = '400 22px sans-serif';
      ctx.fillText('1. Telefon kameranızı açın ve QR koda tutun', 450, 955);
      ctx.fillText('2. Açılan sayfadan fotoğraflarınızı seçin', 450, 998);
      ctx.fillText('3. İsterseniz kısa bir tebrik notu bırakın', 450, 1041);

      ctx.fillStyle = '#b08946';
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText('AnıKare ile sevgiyle saklandı', 450, 1150);

      const link = document.createElement('a');
      link.download = `${event.title.toLowerCase().replace(/\s+/g, '-')}-masa-karti.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  const downloadAllZip = async () => {
    if (event.photos.length === 0) return;
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      for (let i = 0; i < event.photos.length; i++) {
        const p = event.photos[i];
        const res = await fetch(p.dataUrl);
        const blob = await res.blob();
        const ext = p.dataUrl.includes('svg') ? 'svg' : 'jpg';
        const safeName = `${String(i + 1).padStart(2, '0')}-${(p.guestName || 'davetli')
          .toLowerCase()
          .replace(/[^a-z0-9]/gi, '-')}.${ext}`;
        zip.file(safeName, blob);
      }
      const notes = event.photos
        .map((p, idx) => `${idx + 1}. ${p.guestName || 'İsimsiz'} (${p.createdAt}): ${p.note || '-'}`)
        .join('\n');
      zip.file('tebrik-notlari.txt', notes);

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.title.toLowerCase().replace(/\s+/g, '-')}-album.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="container" style={{ padding: '32px 20px 72px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div>
          <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 10 }}>
            <ArrowLeft size={15} /> Ana Sayfa
          </button>
          <h1 style={{ fontSize: '2.2rem', lineHeight: 1.15 }}>{event.title}</h1>
          <p style={{ color: '#57534e', fontSize: '0.94rem' }}>
            {event.type} • {event.date} • <strong>{event.photos.length} anı</strong> toplandı
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button className="btn btn-primary" onClick={onOpenGuestView}>
            <Camera size={17} /> Davetli Ekranını Test Et
          </button>
          <button
            className="btn btn-dark"
            onClick={downloadAllZip}
            disabled={event.photos.length === 0 || downloadingZip}
          >
            <Download size={17} />
            {downloadingZip ? 'Hazırlanıyor...' : `Tümünü İndir (ZIP)`}
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left: Printable QR Table Card */}
        <div className="card">
          <div className="table-card-preview">
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8f6c30', letterSpacing: '0.08em' }}>
              MASA KARTI ÖNİZLEME
            </div>
            <h3 style={{ fontSize: '1.6rem', marginTop: 6 }}>{event.title}</h3>
            <p style={{ fontSize: '0.86rem', color: '#57534e', marginTop: 4 }}>
              Çektiğiniz fotoğrafları bizimle paylaşmak için QR kodu okutun!
            </p>

            <div className="qr-box">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Etkinlik QR Kodu" width={190} height={190} />
              ) : (
                <div style={{ width: 190, height: 190 }} />
              )}
            </div>

            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#3f6255' }}>
              Uygulama indirmeden • 5 saniyede yükleyin
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={downloadTableCard}>
              <Printer size={16} /> Baskıya Hazır Masa Kartını İndir (PNG)
            </button>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={copyLink}>
              {copied ? <Check size={16} color="#3f6255" /> : <Share2 size={16} />}
              {copied ? 'Davetli Linki Kopyalandı!' : 'Davetli Yükleme Linkini Kopyala'}
            </button>
          </div>
        </div>

        {/* Right: Live Gallery */}
        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 18,
            }}
          >
            <h2 style={{ fontSize: '1.7rem' }}>Toplanan Anılar ({event.photos.length})</h2>
            <span className="pill" style={{ background: '#e5f0eb', color: '#2c4c40' }}>
              Gizli Albüm • Sadece Ev Sahibi Görür
            </span>
          </div>

          {event.photos.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '56px 20px',
                background: '#faf7f2',
                borderRadius: 16,
                border: '1px dashed #d6cbb9',
              }}
            >
              <ImageIcon size={40} color="#b08946" style={{ marginBottom: 10 }} />
              <h3 style={{ fontSize: '1.4rem', marginBottom: 6 }}>Henüz fotoğraf yüklenmedi</h3>
              <p style={{ color: '#57534e', fontSize: '0.92rem', marginBottom: 18 }}>
                “Davetli Ekranını Test Et” butonuna basarak kendi telefonunuzdan veya
                bilgisayarınızdan ilk fotoğrafı yükleyip nasıl çalıştığını görebilirsiniz.
              </p>
              <button className="btn btn-primary" onClick={onOpenGuestView}>
                <Camera size={16} /> İlk Fotoğrafı Yükle
              </button>
            </div>
          ) : (
            <div className="gallery-grid">
              {event.photos.map((photo) => (
                <div key={photo.id} className="photo-card">
                  <img src={photo.dataUrl} alt={photo.guestName} className="photo-img" />
                  <div className="photo-meta">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem' }}>
                        {photo.guestName || 'İsimsiz Davetli'}
                      </strong>
                      <button
                        title="Sil"
                        onClick={() => onDeletePhoto(photo.id)}
                        style={{ color: '#a8a29e', padding: 4 }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    {photo.note && (
                      <p style={{ fontSize: '0.84rem', color: '#57534e' }}>“{photo.note}”</p>
                    )}
                    <span style={{ fontSize: '0.75rem', color: '#a8a29e' }}>{photo.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
