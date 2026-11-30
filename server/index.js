import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const SHOPIER_PAT = process.env.SHOPIER_PAT;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'anikare-shopier-verifier' });
});

app.post('/api/verify-payment', async (req, res) => {
  const { eventId, email } = req.body || {};
  if (!eventId || !email) {
    return res.status(400).json({ ok: false, message: 'Eksik bilgi.' });
  }

  if (!SHOPIER_PAT || !SUPABASE_URL || !SUPABASE_KEY) {
    return res.status(500).json({ ok: false, message: 'Sunucu ayarları eksik.' });
  }

  try {
    const shopierRes = await fetch('https://api.shopier.com/v1/orders?limit=50', {
      headers: {
        Authorization: `Bearer ${SHOPIER_PAT}`,
        Accept: 'application/json',
      },
    });

    if (!shopierRes.ok) {
      return res.status(502).json({
        ok: false,
        message: 'Shopier siparişleri şu an kontrol edilemedi.',
      });
    }

    const ordersData = await shopierRes.json();
    const orders = Array.isArray(ordersData)
      ? ordersData
      : ordersData?.data || ordersData?.orders || [];

    const targetEmail = email.trim().toLowerCase();
    const matchedOrder = orders.find((order) => {
      const buyerEmail = (
        order?.shippingInfo?.email ||
        order?.billingInfo?.email ||
        order?.buyer?.email ||
        order?.email ||
        ''
      )
        .trim()
        .toLowerCase();
      const status = String(order?.paymentStatus || order?.status || '').toLowerCase();
      const isPaid = !status.includes('cancel') && !status.includes('refund') && !status.includes('fail');
      return buyerEmail === targetEmail && isPaid;
    });

    if (!matchedOrder) {
      return res.json({
        ok: false,
        paid: false,
        message: 'Bu e-posta adresiyle onaylanmış bir Shopier ödemesi henüz bulunamadı.',
      });
    }

    // Unlock event in Supabase
    const patchRes = await fetch(
      `${SUPABASE_URL}/rest/v1/events?id=eq.${encodeURIComponent(eventId)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ paid: true }),
      }
    );

    if (!patchRes.ok) {
      return res.status(500).json({ ok: false, message: 'Albüm güncellenemedi.' });
    }

    return res.json({ ok: true, paid: true });
  } catch (err) {
    return res.status(500).json({ ok: false, message: 'Doğrulama hatası.' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`AnıKare Shopier verifier running on port ${PORT}`);
});
