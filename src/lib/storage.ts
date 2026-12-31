import { DEFAULT_STORY } from '../data/defaultStory';
import { StoryContent, StoryPhoto } from '../types/story';
import { isSupabaseConfigured, supabase, SUPABASE_BUCKET } from './supabase';

const DB_NAME = 'new-year-2027-surprise-db';
const DB_VERSION = 1;
const STORE_NAME = 'stories';
const LOCAL_KEY = 'active-story';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalStory(story: StoryContent): Promise<void> {
  const updated: StoryContent = { ...story, updatedAt: new Date().toISOString() };
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(updated, LOCAL_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback for restricted private browsing modes
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  }
}

export async function loadLocalStory(): Promise<StoryContent> {
  try {
    const db = await openDB();
    const record = await new Promise<StoryContent | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(LOCAL_KEY);
      req.onsuccess = () => resolve(req.result as StoryContent | undefined);
      req.onerror = () => reject(req.error);
    });
    if (record) return mergeWithDefaults(record);
  } catch {
    // try localStorage fallback
  }

  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return mergeWithDefaults(JSON.parse(raw) as Partial<StoryContent>);
  } catch {
    // ignore
  }

  return DEFAULT_STORY;
}

export async function resetLocalStory(): Promise<StoryContent> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(LOCAL_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(LOCAL_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_STORY;
}

function mergeWithDefaults(partial: Partial<StoryContent>): StoryContent {
  return {
    ...DEFAULT_STORY,
    ...partial,
    wishes: (partial.wishes && partial.wishes.length === 3 ? partial.wishes : DEFAULT_STORY.wishes) as [
      string,
      string,
      string,
    ],
    promises: (partial.promises && partial.promises.length === 3
      ? partial.promises
      : DEFAULT_STORY.promises) as [string, string, string],
    lanternCaptions: (partial.lanternCaptions && partial.lanternCaptions.length === 3
      ? partial.lanternCaptions
      : DEFAULT_STORY.lanternCaptions) as [string, string, string],
    futurePlans: (partial.futurePlans && partial.futurePlans.length === 3
      ? partial.futurePlans
      : DEFAULT_STORY.futurePlans) as [string, string, string],
    photos: Array.isArray(partial.photos) ? partial.photos : [],
    settings: {
      ...DEFAULT_STORY.settings,
      ...(partial.settings || {}),
    },
  };
}

/** Generate a clean shareable slug ID */
export function generateShareId(herName?: string): string {
  const clean = (herName || 'love')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 14);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${clean || 'love'}-${rand}`;
}

/** Converts a data URL to a Blob for Supabase upload */
async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

/** Load a shared story by ID from Supabase, falling back to local story if unavailable. */
export async function loadStoryById(shareId: string | null): Promise<{ story: StoryContent; source: 'cloud' | 'local' }> {
  if (shareId && isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('stories').select('data').eq('id', shareId).single();
      if (!error && data?.data) {
        return { story: mergeWithDefaults(data.data as Partial<StoryContent>), source: 'cloud' };
      }
    } catch {
      // Fall through to local story
    }
  }
  const local = await loadLocalStory();
  return { story: local, source: 'local' };
}

/**
 * Publishes the complete story (including uploading any local data-URL photos & MP3)
 * to Supabase so it can be shared via a unique URL across devices without login.
 */
export async function publishStoryToCloud(
  story: StoryContent,
  onProgress?: (msg: string) => void
): Promise<{ shareId: string; shareUrl: string; story: StoryContent }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
  }

  const shareId = story.id && story.id !== 'default-2027' ? story.id : generateShareId(story.herName);
  const uploadedPhotos: StoryPhoto[] = [];

  for (let i = 0; i < story.photos.length; i++) {
    const photo = story.photos[i];
    if (photo.url.startsWith('data:')) {
      onProgress?.(`Uploading photo ${i + 1} of ${story.photos.length}...`);
      const blob = await dataUrlToBlob(photo.url);
      const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
      const path = `${shareId}/photo-${photo.id}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from(SUPABASE_BUCKET).upload(path, blob, {
        upsert: true,
        contentType: blob.type || 'image/jpeg',
      });
      if (uploadErr) throw uploadErr;
      const { data: pub } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
      uploadedPhotos.push({ ...photo, url: pub.publicUrl });
    } else {
      uploadedPhotos.push(photo);
    }
  }

  let finalMusicUrl = story.settings.musicUrl;
  if (finalMusicUrl && finalMusicUrl.startsWith('data:')) {
    onProgress?.('Uploading background music...');
    const blob = await dataUrlToBlob(finalMusicUrl);
    const path = `${shareId}/music.mp3`;
    const { error: mErr } = await supabase.storage.from(SUPABASE_BUCKET).upload(path, blob, {
      upsert: true,
      contentType: blob.type || 'audio/mpeg',
    });
    if (mErr) throw mErr;
    const { data: pub } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
    finalMusicUrl = pub.publicUrl;
  }

  const finalStory: StoryContent = {
    ...story,
    id: shareId,
    photos: uploadedPhotos,
    settings: {
      ...story.settings,
      musicUrl: finalMusicUrl,
    },
    updatedAt: new Date().toISOString(),
  };

  onProgress?.('Saving your romantic surprise...');
  const { error: dbErr } = await supabase
    .from('stories')
    .upsert({ id: shareId, data: finalStory, updated_at: finalStory.updatedAt });
  if (dbErr) throw dbErr;

  await saveLocalStory(finalStory);

  const shareUrl = `${window.location.origin}${window.location.pathname}#/s/${shareId}`;
  return { shareId, shareUrl, story: finalStory };
}

/**
 * Optimizes an uploaded image file while preserving its original aspect ratio.
 * Encodes as compact WebP (JPEG fallback) with max edge 1280px for instant mobile loading.
 */
export function fileToOptimizedDataUrl(file: File, maxDimension = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(src); // Fallback to raw data URL if image decode fails
      img.onload = () => {
        const { width, height } = img;
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const targetW = Math.round(width * scale);
        const targetH = Math.round(height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const webp = canvas.toDataURL('image/webp', 0.8);
        if (webp.startsWith('data:image/webp')) {
          resolve(webp);
          return;
        }
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read audio file'));
    reader.readAsDataURL(file);
  });
}
