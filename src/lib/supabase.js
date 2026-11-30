import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export const STORAGE_BUCKET = 'anikare-photos';

export async function fetchCloudEvents() {
  if (!supabase) return null;
  try {
    const { data: eventsData, error: eventsErr } = await supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false });

    if (eventsErr || !eventsData) return null;

    const { data: photosData } = await supabase
      .from('photos')
      .select('*')
      .order('created_at', { ascending: false });

    const photosByEvent = {};
    (photosData || []).forEach((p) => {
      if (!photosByEvent[p.event_id]) photosByEvent[p.event_id] = [];
      photosByEvent[p.event_id].push({
        id: p.id,
        guestName: p.guest_name,
        note: p.note,
        createdAt: p.created_label,
        dataUrl: p.public_url,
        storagePath: p.storage_path,
        fileName: p.file_name,
      });
    });

    return eventsData.map((ev) => ({
      id: ev.id,
      title: ev.title,
      type: ev.type,
      date: ev.event_date,
      welcomeMessage: ev.welcome_message,
      packageName: ev.package_name,
      ownerEmail: ev.owner_email,
      expiresAt: ev.expires_at,
      paid: ev.paid,
      photos: photosByEvent[ev.id] || [],
    }));
  } catch {
    return null;
  }
}

export async function fetchCloudEventById(eventId) {
  if (!supabase || !eventId) return null;
  try {
    const { data: ev, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    if (error || !ev) return null;

    const { data: photosData } = await supabase
      .from('photos')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });

    return {
      id: ev.id,
      title: ev.title,
      type: ev.type,
      date: ev.event_date,
      welcomeMessage: ev.welcome_message,
      packageName: ev.package_name,
      ownerEmail: ev.owner_email,
      expiresAt: ev.expires_at,
      paid: ev.paid,
      photos: (photosData || []).map((p) => ({
        id: p.id,
        guestName: p.guest_name,
        note: p.note,
        createdAt: p.created_label,
        dataUrl: p.public_url,
        storagePath: p.storage_path,
        fileName: p.file_name,
      })),
    };
  } catch {
    return null;
  }
}

export async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createCloudEvent(ev) {
  if (!supabase) return false;
  try {
    const payload = {
      id: ev.id,
      title: ev.title,
      type: ev.type,
      event_date: ev.date,
      welcome_message: ev.welcomeMessage,
      package_name: ev.packageName || 'Düğün Paketi',
      owner_email: ev.ownerEmail || null,
      owner_password: ev.ownerPasswordHash || null,
      expires_at: ev.expiresAt || null,
      paid: !!ev.paid,
    };
    const { error } = await supabase.from('events').insert(payload);
    if (error) {
      // Fallback if owner_password or expires_at column not yet added
      const { owner_password, expires_at, ...basicPayload } = payload;
      const { error: retryErr } = await supabase.from('events').insert(basicPayload);
      return !retryErr;
    }
    return true;
  } catch {
    return false;
  }
}

export async function loginHostByEvent(email, password) {
  const normalized = email.trim().toLowerCase();
  const passHash = await hashPassword(password);

  if (supabase) {
    try {
      const { data } = await supabase
        .from('events')
        .select('*')
        .eq('owner_email', normalized)
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        const matched = data.find(
          (ev) => !ev.owner_password || ev.owner_password === passHash
        );
        if (matched) return { ok: true, eventId: matched.id };
        return { ok: false, reason: 'wrong_password' };
      }
    } catch {
      // Fall through to local check
    }
  }
  return { ok: false, reason: 'not_found', passHash };
}

export async function uploadCloudPhoto(eventId, photoObj) {
  if (!supabase) return null;
  try {
    const res = await fetch(photoObj.dataUrl);
    const blob = await res.blob();
    const safeFileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const storagePath = `${eventId}/${safeFileName}`;

    const { error: uploadErr } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: false });

    if (uploadErr) return null;

    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    const publicUrl = urlData?.publicUrl;
    if (!publicUrl) return null;

    const { error: dbErr } = await supabase.from('photos').insert({
      id: photoObj.id,
      event_id: eventId,
      guest_name: photoObj.guestName,
      note: photoObj.note,
      created_label: photoObj.createdAt,
      public_url: publicUrl,
      storage_path: storagePath,
      file_name: photoObj.fileName || safeFileName,
    });

    if (dbErr) return null;

    return {
      ...photoObj,
      dataUrl: publicUrl,
      storagePath,
    };
  } catch {
    return null;
  }
}

export async function deleteCloudPhoto(photoId, storagePath) {
  if (!supabase) return;
  try {
    await supabase.from('photos').delete().eq('id', photoId);
    if (storagePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    }
  } catch {
    // ignore
  }
}
