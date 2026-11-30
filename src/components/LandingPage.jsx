import React, { useState } from 'react';
import {
  Camera,
  QrCode,
  Download,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Smartphone,
  ShieldCheck,
  Heart,
  ArrowRight,
  Users,
} from 'lucide-react';
import { PACKAGES } from './CheckoutModal';

const FAQS = [
  {
    q: 'Davetlilerin telefonuna uygulama indirmesi gerekiyor mu?',
    a: 'Hayır. Davetliler telefon kameralarıyla masadaki QR kodu okutur. Tarayıcıda açılan albüm sayfasından üyelik oluşturmadan doğrudan galerilerindeki fotoğraf ve videoları yükleyebilirler.',
  },
  {
    q: 'Davetli sayısında bir sınır var mı?',
    a: 'Hayır, tüm paketlerimizde sınırsız davetli katılımı bulunur. 50 kişilik samimi bir nişanda da, 1.000 kişilik büyük bir düğünde de tüm misafirleriniz aynı anda sorunsuz yükleme yapabilir.',
  },
  {
    q: 'Fotoğrafların kalitesi WhatsApp’taki gibi düşer mi?',
    a: 'Hayır. WhatsApp ve benzeri mesajlaşma uygulamaları fotoğrafları sıkıştırarak kalite kaybına yol açar. AnıKare’de tüm kareler orijinal yüksek çözünürlüğünde saklanır.',
  },
  {
    q: 'Fotoğraflar nerede ve ne kadar süre saklanır?',
    a: 'Tüm anılar size özel şifreli bulut albümünüzde saklanır. Seçtiğiniz pakete göre 6 ay, 1 yıl veya 2 yıl boyunca dilediğiniz zaman tüm arşivi tek tıkla ZIP olarak indirebilirsiniz.',
  },
  {
    q: 'İstemediğim bir fotoğrafı veya notu silebilir miyim?',
    a: 'Evet. Albümün tek yöneticisi sizsiniz. Yönetim panelinizden dilediğiniz fotoğrafı veya tebrik mesajını anında kaldırabilirsiniz.',
  },
];

export default function LandingPage({
  onStartCreate,
  onSelectPackage,
  onOpenDemo,
  onOpenGuestDemo,
}) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="pill">
              <Sparkles size={15} /> Düğün, Nişan & Özel Davetler İçin
            </span>
            <h1>
              En özel gününüzün <span>her karesi</span> tek albümde toplansın.
            </h1>
            <p className="hero-sub">
              Masalarınıza yerleştireceğiniz zarif bir <strong>QR kart</strong> ile
              tüm davetlilerinizin çektiği fotoğraf, video ve tebrik notları uygulama
              indirmeden, orijinal kalitesinde size özel albümde biriksin.
            </p>

            <div className="hero-cta">
              <button className="btn btn-primary btn-lg" onClick={onStartCreate}>
                Albümünüzü Oluşturun <ArrowRight size={18} />
              </button>
              <a href="#fiyatlar" className="btn btn-secondary btn-lg" style={{ textDecoration: 'none' }}>
                Paketleri İncele
              </a>
            </div>

            <div className="trust-row">
              <span className="trust-item">
                <Users size={16} color="#b08946" /> Sınırsız davetli katılımı
              </span>
              <span className="trust-item">
                <Smartphone size={16} color="#b08946" /> Uygulama gerektirmez
              </span>
              <span className="trust-item">
                <ShieldCheck size={16} color="#b08946" /> Orijinal HD kalite
              </span>
            </div>
          </div>

          {/* Right Visual: Editorial Wedding Table Photo */}
          <div className="hero-photo-frame">
            <img
              src="/images/wedding-hero.jpg"
              alt="Düğün masasında zarif QR kodlu anı kartı"
              className="hero-photo"
            />
            <div className="hero-photo-caption">
              <div>
                <div style={{ fontSize: '0.78rem', color: '#8f6c30', fontWeight: 700 }}>
                  ZARİF MASA KARTI DENEYİMİ
                </div>
                <div style={{ fontSize: '0.92rem', color: '#1c1917', fontWeight: 600 }}>
                  Kamerayla okut, anında albüme ekle
                </div>
              </div>
              <button className="btn btn-dark btn-sm" onClick={onOpenGuestDemo}>
                <Camera size={15} /> Davetli Ekranını Dene
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* OCCASIONS STRIP */}
      <section className="occasions-strip">
        <div className="container">
          <div className="botanical-divider">
            <span className="divider-line" />
            <Heart size={16} color="#b08946" />
            <span className="divider-line" />
          </div>
          <div className="occasions-grid">
            <div className="occasion-card">
              <div className="occasion-tag">DÜĞÜN</div>
              <h3>İlk Danstan Son Şarkıya</h3>
              <p>Gelin-damat hazırlığından eğlencenin en samimi anlarına kadar her kare tek yerde.</p>
            </div>
            <div className="occasion-card">
              <div className="occasion-tag">NİŞAN & SÖZ</div>
              <h3>Yüzüklerin Takıldığı O An</h3>
              <p>Ailelerinizin ve yakın dostlarınızın çektiği tüm özel kareler yüksek kalitede saklansın.</p>
            </div>
            <div className="occasion-card">
              <div className="occasion-tag">KINA GECESİ</div>
              <h3>Renkli & Coşkulu Hatıralar</h3>
              <p>Kına yakılırken ve eğlence boyunca çekilen tüm anlar ertesi sabah elinizin altında.</p>
            </div>
            <div className="occasion-card">
              <div className="occasion-tag">ÖZEL DAVETLER</div>
              <h3>Baby Shower & Doğum Günü</h3>
              <p>Hayatınızın her dönüm noktasında misafirlerinizden kalıcı bir dijital anı defteri.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="nasil-calisir" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="pill">Nasıl Çalışır?</span>
            <h2>Üç zarif adımda tüm düğün anılarınız güvende.</h2>
            <p>
              Profesyonel fotoğrafçınızın yakalayamadığı en samimi, en doğal anları
              davetlilerinizin gözünden zahmetsizce bir araya getirin.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-who">1. Davetten Önce • Ev Sahibi</span>
              <h3>Albümünüzü Açın ve QR Kartınızı İndirin</h3>
              <p>
                Etkinlik bilgilerinizi girip paketinizi seçin. Size özel QR kod ve
                masalarınızın konseptine yakışan baskıya hazır masa kartı tasarımı
                anında hazırlanır.
              </p>
            </div>

            <div className="step-card">
              <span className="step-who">2. Davet Gecesi • Misafirleriniz</span>
              <h3>Kamerayla Okutun ve Anında Paylaşın</h3>
              <p>
                Sınırsız sayıda davetli, uygulama indirmeden ve üye olmadan QR kodu
                okutup çektikleri fotoğraf, video ve güzel dileklerini albümünüze
                ekler.
              </p>
            </div>

            <div className="step-card">
              <span className="step-who">3. Ertesi Gün • Ev Sahibi</span>
              <h3>Tüm Arşivi Orijinal Kalitede İndirin</h3>
              <p>
                Davet sonrası tüm misafirlerinizin gözünden biriken yüzlerce kareyi ve
                tebrik defterini tek tıkla yüksek çözünürlüklü ZIP arşivi olarak
                indirin.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL LIFESTYLE BANNER */}
      <section className="section">
        <div className="container lifestyle-grid">
          <div className="lifestyle-photo-wrap">
            <img
              src="/images/wedding-guests.jpg"
              alt="Düğün gecesi anı yakalayan davetliler"
              className="lifestyle-photo"
            />
          </div>
          <div>
            <span className="pill" style={{ marginBottom: 12 }}>
              <QrCode size={14} /> WhatsApp Gruplarına Zarif Alternatif
            </span>
            <h2 style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.6rem)', lineHeight: 1.15, marginBottom: 16 }}>
              En güzel kareler telefon galerilerinde kaybolmasın.
            </h2>
            <p style={{ color: '#57534e', marginBottom: 22 }}>
              Düğün veya nişan sonrası herkesten tek tek fotoğraf istemek yerine,
              gecenin enerjisi sürerken tüm anıları tek bir şık albümde toplayın.
            </p>
            <ul className="compare-list">
              <li>
                <CheckCircle2 size={18} color="#3f6255" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Orijinal çözünürlük:</strong> Mesajlaşma uygulamaları gibi kalite kaybı yaşanmaz.</span>
              </li>
              <li>
                <CheckCircle2 size={18} color="#3f6255" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Sınırsız davetli:</strong> İster 50 ister 1.000 misafir, herkes aynı anda yükleyebilir.</span>
              </li>
              <li>
                <CheckCircle2 size={18} color="#3f6255" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Dijital tebrik defteri:</strong> Her fotoğrafın yanında misafirlerinizin içten dilekleri saklanır.</span>
              </li>
              <li>
                <XCircle size={18} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Numara toplama, grup kurma veya uygulama indirme zahmeti yok.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="fiyatlar" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="pill">Şeffaf Fiyatlandırma</span>
            <h2>Abonelik yok. Etkinlik başına tek seferlik ödeme.</h2>
            <p>
              Tüm paketlerde sınırsız davetli katılımı ve anında QR teslimatı dahildir.
              Ödeme ekranında <strong>DUGUN20</strong> koduyla %20 indirim kazanabilirsiniz.
            </p>
          </div>

          <div className="pricing-grid">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`price-card ${pkg.popular ? 'featured' : ''}`}
              >
                <div>
                  {pkg.popular && (
                    <span className="pill" style={{ marginBottom: 10 }}>
                      <Heart size={13} /> En Çok Tercih Edilen
                    </span>
                  )}
                  <div style={{ fontWeight: 700, color: pkg.popular ? '#8f6c30' : '#57534e' }}>
                    {pkg.name}
                  </div>
                  <div className="price-amount">{pkg.price} ₺</div>
                  <div style={{ fontSize: '0.85rem', color: '#78716c', marginBottom: 20 }}>
                    Tek seferlik ödeme • {pkg.duration}
                  </div>
                  <ul className="compare-list">
                    {pkg.features.map((feat, i) => (
                      <li key={i}>
                        <CheckCircle2 size={16} color="#3f6255" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className={`btn ${pkg.popular ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ width: '100%', marginTop: 24 }}
                  onClick={() => onSelectPackage(pkg.id)}
                >
                  {pkg.popular ? 'Düğün Paketini Seç' : 'Bu Paketle Başla'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="sss" className="section">
        <div className="container">
          <div className="section-header">
            <span className="pill">Sıkça Sorulan Sorular</span>
            <h2>Merak Ettikleriniz</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="faq-item">
                  <button
                    className="faq-q"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && <div className="faq-a">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
