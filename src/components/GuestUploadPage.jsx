import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Heart, ArrowLeft, Upload, X } from 'lucide-react';
import { compressImageFile } from '../utils/storage';

export default function GuestUploadPage({ event, onUploadPhotos, onBackToDashboard }) {
  const fileInputRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [guestName, setGuestName] = useState('');
  const [note, setNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const processed = await Promise.all(
      files.map(async (f) => ({
        id: `${Date.now()}-${Math.random()}`,
        name: f.name,
        dataUrl: await compressImageFile(f),
      }))
    );
    setSelectedFiles((prev) => [...prev, ...processed]);
  };

  const removeFile = (id) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;
    setUploading(true);

    const now = new Date();
    const formatted = `${String(now.getDate()).padStart(2, '0')}.${String(
      now.getMonth() + 1
    ).padStart(2, '0')}.${now.getFullYear()} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newPhotos = selectedFiles.map((f) => ({
      id: `photo-${Date.now()}-${Math.random()}`,
      guestName: guestName.trim() || 'Misafir',
      note: note.trim(),
      createdAt: formatted,
      dataUrl: f.dataUrl,
      fileName: f.name,
    }));

    setTimeout(() => {
      onUploadPhotos(newPhotos);
      setSubmittedCount(newPhotos.length);
      setSelectedFiles([]);
      setNote('');
      setUploading(false);
    }, 350);
  };

  return (
    <div className="guest-shell">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <button className="btn btn-secondary btn-sm" onClick={onBackToDashboard}>
          <ArrowLeft size={15} /> Albüm Paneline Dön
        </button>
        <span className="pill">Davetli Görünümü</span>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: '#f6eedf',
              color: '#b08946',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Heart size={24} />
          </div>
          <h1 style={{ fontSize: '2rem', lineHeight: 1.15 }}>{event.title}</h1>
          <p style={{ color: '#57534e', fontSize: '0.92rem', marginTop: 8 }}>
            {event.welcomeMessage}
          </p>
        </div>

        {/* Clear onboarding notice for guests */}
        <div
          style={{
            background: '#e5f0eb',
            color: '#2c4c40',
            padding: '10px 14px',
            borderRadius: 12,
            fontSize: '0.84rem',
            fontWeight: 500,
            textAlign: 'center',
            marginBottom: 20,
          }}
        >
          Uygulama indirmenize veya üye olmanıza gerek yok! Galerinizden fotoğraf
          seçip hemen gönderin.
        </div>

        {submittedCount > 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 10px' }}>
            <CheckCircle2 size={52} color="#3f6255" style={{ marginBottom: 12 }} />
            <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Teşekkürler!</h2>
            <p style={{ color: '#57534e', marginBottom: 22 }}>
              <strong>{submittedCount} fotoğrafınız</strong> albüme başarıyla eklendi.
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={() => setSubmittedCount(0)}
              >
                <Camera size={17} /> Daha Fazla Fotoğraf Yükle
              </button>
              <button className="btn btn-secondary" onClick={onBackToDashboard}>
                Albümde Gör
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            <div
              className="upload-dropzone"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={34} color="#8f6c30" style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 700, fontSize: '1.02rem', color: '#1c1917' }}>
                Fotoğraf Seçmek İçin Dokunun
              </div>
              <div style={{ fontSize: '0.85rem', color: '#57534e', marginTop: 4 }}>
                Aynı anda birden fazla fotoğraf seçebilirsiniz
              </div>
            </div>

            {selectedFiles.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  marginTop: 14,
                }}
              >
                {selectedFiles.map((f) => (
                  <div key={f.id} style={{ position: 'relative' }}>
                    <img
                      src={f.dataUrl}
                      alt={f.name}
                      style={{
                        width: '100%',
                        aspectRatio: '1 / 1',
                        objectFit: 'cover',
                        borderRadius: 10,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(f.id)}
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'rgba(28,25,23,0.75)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="form-group" style={{ marginTop: 18 }}>
              <label className="form-label">Adınız Soyadınız (İsteğe bağlı)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Örn: Ahmet Yılmaz"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tebrik Notunuz (İsteğe bağlı)</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Örn: Bir ömür boyu mutluluklar dilerim!"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={selectedFiles.length === 0 || uploading}
            >
              {uploading
                ? 'Gönderiliyor...'
                : selectedFiles.length > 0
                ? `${selectedFiles.length} Fotoğrafı Albüme Gönder`
                : 'Önce Fotoğraf Seçin'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
