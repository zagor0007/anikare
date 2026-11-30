import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import LandingPage from './components/LandingPage';
import CreateEventForm from './components/CreateEventForm';
import EventDashboard from './components/EventDashboard';
import GuestUploadPage from './components/GuestUploadPage';
import CheckoutModal from './components/CheckoutModal';
import HostLoginModal from './components/HostLoginModal';
import { DEMO_EVENT_ID, loadEvents, saveEvents } from './utils/storage';
import {
  supabase,
  fetchCloudEvents,
  fetchCloudEventById,
  createCloudEvent,
  uploadCloudPhoto,
  deleteCloudPhoto,
} from './lib/supabase';

export default function App() {
  const [events, setEvents] = useState(() => loadEvents());
  const [view, setView] = useState('landing'); // landing | create | dashboard | guest
  const [activeEventId, setActiveEventId] = useState(DEMO_EVENT_ID);
  const [loadingCloudEvent, setLoadingCloudEvent] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [selectedPkgId, setSelectedPkgId] = useState('dugun');
  const [pendingEventDraft, setPendingEventDraft] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const evtId = params.get('event');
    const mode = params.get('mode');
    if (evtId) {
      setActiveEventId(evtId);
      setView(mode === 'guest' ? 'guest' : 'dashboard');
      setLoadingCloudEvent(true);
      fetchCloudEventById(evtId).then((cloudEv) => {
        if (cloudEv) {
          setEvents((prev) => {
            const exists = prev.some((e) => e.id === cloudEv.id);
            return exists
              ? prev.map((e) => (e.id === cloudEv.id ? cloudEv : e))
              : [cloudEv, ...prev];
          });
        }
        setLoadingCloudEvent(false);
      });
    }

    // Load real cloud events from Supabase if tables are ready
    fetchCloudEvents().then((cloudEvents) => {
      if (cloudEvents && cloudEvents.length > 0) {
        setEvents((prev) => {
          const demo = prev.find((e) => e.id === DEMO_EVENT_ID);
          const hasDemo = cloudEvents.some((e) => e.id === DEMO_EVENT_ID);
          return demo && !hasDemo ? [...cloudEvents, demo] : cloudEvents;
        });
      }
    });
    // Listen for real Supabase Magic Link login (both initial session & auth change)
    const openHostAlbumForEmail = (userEmail) => {
      const normalized = userEmail.toLowerCase();
      fetchCloudEvents().then((cloudEvents) => {
        const list = cloudEvents && cloudEvents.length > 0 ? cloudEvents : loadEvents();
        if (cloudEvents && cloudEvents.length > 0) {
          setEvents(cloudEvents);
        }
        const matched = list.find(
          (ev) => ev.ownerEmail && ev.ownerEmail.toLowerCase() === normalized
        );
        if (matched) setActiveEventId(matched.id);
        setLoginOpen(false);
        setView('dashboard');
      });
    };

    let authSub;
    if (supabase && mode !== 'guest') {
      supabase.auth.getSession().then(({ data }) => {
        const hasAuthHash =
          window.location.hash.includes('access_token') ||
          window.location.search.includes('code=');
        if (hasAuthHash && data?.session?.user?.email) {
          openHostAlbumForEmail(data.session.user.email);
        }
      });

      const { data } = supabase.auth.onAuthStateChange((authEvent, session) => {
        if (
          (authEvent === 'SIGNED_IN' || authEvent === 'INITIAL_SESSION') &&
          session?.user?.email
        ) {
          const hasAuthHash =
            window.location.hash.includes('access_token') ||
            window.location.search.includes('code=');
          if (authEvent === 'SIGNED_IN' || hasAuthHash) {
            openHostAlbumForEmail(session.user.email);
          }
        }
      });
      authSub = data?.subscription;
    }

    return () => {
      authSub?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  const activeEvent =
    events.find((e) => e.id === activeEventId) || events[0];

  const handleProceedToCheckout = (draft) => {
    setPendingEventDraft(draft);
    setCheckoutOpen(true);
  };

  const handlePaymentSuccess = (paymentInfo) => {
    const expiresDate = new Date();
    expiresDate.setMonth(expiresDate.getMonth() + (paymentInfo.durationMonths || 12));
    const expiresAt = expiresDate.toISOString();

    const newEvent = pendingEventDraft
      ? {
          ...pendingEventDraft,
          packageName: paymentInfo.packageName,
          shopierUrl: paymentInfo.shopierUrl,
          ownerEmail: paymentInfo.email,
          ownerPasswordHash: paymentInfo.ownerPasswordHash,
          expiresAt,
          paid: false,
        }
      : {
          id: `evt-${Date.now()}`,
          title: 'Yeni Düğün Albümüm',
          type: 'Düğün',
          date: '2026-09-12',
          welcomeMessage:
            'Bu en özel günümüzde çektiğiniz fotoğraf ve tebrik notlarını bizimle paylaştığınız için teşekkür ederiz!',
          photos: [],
          packageName: paymentInfo.packageName,
          shopierUrl: paymentInfo.shopierUrl,
          ownerEmail: paymentInfo.email,
          ownerPasswordHash: paymentInfo.ownerPasswordHash,
          expiresAt,
          paid: false,
        };

    setEvents((prev) => [newEvent, ...prev]);
    createCloudEvent(newEvent);
    setActiveEventId(newEvent.id);
    setPendingEventDraft(null);
    setCheckoutOpen(false);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadPhotos = async (newPhotos) => {
    const uploadedList = await Promise.all(
      newPhotos.map(async (p) => {
        const cloudSaved = await uploadCloudPhoto(activeEvent.id, p);
        return cloudSaved || p;
      })
    );

    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === activeEvent.id
          ? { ...ev, photos: [...uploadedList, ...ev.photos] }
          : ev
      )
    );
  };

  const handleDeletePhoto = (photoId) => {
    const target = activeEvent?.photos.find((p) => p.id === photoId);
    deleteCloudPhoto(photoId, target?.storagePath);
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === activeEvent.id
          ? { ...ev, photos: ev.photos.filter((p) => p.id !== photoId) }
          : ev
      )
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <header className="navbar">
        <div className="container navbar-inner">
          <button
            className="brand"
            onClick={() => {
              setView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="brand-icon">
              <Camera size={20} />
            </span>
            AnıKare
          </button>

          {view === 'landing' && (
            <nav className="nav-links">
              <a href="#nasil-calisir" className="nav-link">
                Nasıl Çalışır?
              </a>
              <a href="#fiyatlar" className="nav-link">
                Paketler
              </a>
              <a href="#sss" className="nav-link">
                Sıkça Sorulanlar
              </a>
            </nav>
          )}

          {view !== 'guest' && (
            <div className="nav-actions">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setLoginOpen(true)}
              >
                Albümüme Giriş
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setView('create');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Albüm Oluştur
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1 }}>
        {view === 'landing' && (
          <LandingPage
            onStartCreate={() => {
              setView('create');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectPackage={(pkgId) => {
              setSelectedPkgId(pkgId);
              setView('create');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenDemo={() => {
              setActiveEventId(events[0]?.id || DEMO_EVENT_ID);
              setView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGuestDemo={() => {
              setActiveEventId(events[0]?.id || DEMO_EVENT_ID);
              setView('guest');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'create' && (
          <CreateEventForm
            onBack={() => setView('landing')}
            onProceedToCheckout={handleProceedToCheckout}
          />
        )}

        {view === 'dashboard' && activeEvent && (
          <EventDashboard
            event={activeEvent}
            onBack={() => setView('landing')}
            onOpenGuestView={() => {
              setView('guest');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeletePhoto={handleDeletePhoto}
          />
        )}

        {view === 'guest' && loadingCloudEvent && (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: '#57534e' }}>
            Albüm yükleniyor...
          </div>
        )}

        {view === 'guest' && !loadingCloudEvent && activeEvent && (
          <GuestUploadPage
            event={activeEvent}
            onUploadPhotos={handleUploadPhotos}
          />
        )}
      </main>

      {checkoutOpen && (
        <CheckoutModal
          initialPackageId={selectedPkgId}
          eventDraft={pendingEventDraft}
          onClose={() => setCheckoutOpen(false)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {loginOpen && (
        <HostLoginModal
          events={events}
          onClose={() => setLoginOpen(false)}
          onLoginSuccess={(eventId) => {
            if (eventId) setActiveEventId(eventId);
            setLoginOpen(false);
            setView('dashboard');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <footer className="footer">
        <div className="container">
          <strong>AnıKare</strong> — Düğün, nişan ve özel davetler için zarif QR fotoğraf albümü.
        </div>
      </footer>
    </div>
  );
}
