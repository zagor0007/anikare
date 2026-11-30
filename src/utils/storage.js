const STORAGE_KEY = 'anikare_events_v1';

// Helper to create warm tasteful sample polaroid SVGs so the demo gallery looks great offline too
function makeSamplePhoto(title, subtitle, bg1, bg2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="400" cy="245" r="95" fill="rgba(255,255,255,0.22)"/>
    <text x="400" y="265" text-anchor="middle" font-family="Georgia, serif" font-size="68" fill="#ffffff">♥</text>
    <text x="400" y="405" text-anchor="middle" font-family="Georgia, serif" font-size="40" font-weight="600" fill="#ffffff">${title}</text>
    <text x="400" y="452" text-anchor="middle" font-family="sans-serif" font-size="22" fill="rgba(255,255,255,0.88)">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEMO_EVENT_ID = 'demo-ayse-mehmet';

export function getDefaultEvents() {
  return [
    {
      id: DEMO_EVENT_ID,
      title: 'Ayşe & Mehmet Düğünü',
      type: 'Düğün',
      date: '2026-08-22',
      welcomeMessage:
        'Bu en özel günümüzde çektiğiniz tüm fotoğraf ve videoları bizimle paylaştığınız için çok teşekkür ederiz!',
      photos: [
        {
          id: 'p1',
          guestName: 'Zeynep Kaya',
          note: 'İlk dansınız muhteşemdi, bir ömür boyu mutluluklar!',
          createdAt: '22.08.2026 21:14',
          dataUrl: makeSamplePhoto('İlk Dans Anı', 'Masa 4 • Zeynep Kaya', '#b08946', '#6e4e1e'),
          fileName: 'ilk-dans-zeynep.svg',
        },
        {
          id: 'p2',
          guestName: 'Burak Demir',
          note: 'Pasta kesilirken harika bir kare yakaladık :)',
          createdAt: '22.08.2026 22:05',
          dataUrl: makeSamplePhoto('Pasta Kesimi', 'Masa 7 • Burak Demir', '#4f6f62', '#2b4239'),
          fileName: 'pasta-kesimi-burak.svg',
        },
        {
          id: 'p3',
          guestName: 'Elif & Can',
          note: 'Harika bir geceydi, her şey çok güzeldi!',
          createdAt: '22.08.2026 22:48',
          dataUrl: makeSamplePhoto('Gelin & Damat', 'Masa 2 • Elif & Can', '#9a6b5c', '#5e3c31'),
          fileName: 'gelin-damat-elif.svg',
        },
      ],
    },
  ];
}

export function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = getDefaultEvents();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getDefaultEvents();
  } catch {
    return getDefaultEvents();
  }
}

export function saveEvents(events) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    // Ignore quota errors in local preview
  }
}

export function compressImageFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
