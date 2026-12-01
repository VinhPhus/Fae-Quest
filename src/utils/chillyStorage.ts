import { ChillyTrack } from '../types';
import { uploadAudioToCloudinary } from './cloudinaryUpload';

const DB_NAME = 'faequest_chilly_healing_db';
const DB_VERSION = 2;
const STORE_PIXEL_ART = 'pixel_art';
const STORE_TRACKS = 'tracks';
const STORE_SETTINGS = 'settings';

const CUSTOM_ART_KEY = 'custom_default_art';

// Cache URL.createObjectURL theo (userId:trackId) để cô lập tuyệt đối giữa các tài khoản
const blobObjectUrlCache = new Map<string, { size: number; type: string; url: string }>();

let activeChillyUserId: string | null = null;

export function setActiveChillyUserId(userId: string | null): void {
  activeChillyUserId = userId ? String(userId).trim() || null : null;
}

export function getActiveChillyUserId(): string | null {
  return activeChillyUserId;
}

export function revokeChillyBlobCache(): void {
  blobObjectUrlCache.forEach((entry) => {
    try {
      URL.revokeObjectURL(entry.url);
    } catch {}
  });
  blobObjectUrlCache.clear();
}

function resolveUserId(userId?: string | null): string | null {
  const uid = userId ?? activeChillyUserId;
  return uid ? String(uid).trim() || null : null;
}

function makeScopedKey(userId: string, key: string): string {
  return `${userId}:${key}`;
}

function getOrCreateCachedBlobUrl(userId: string, trackId: string, blob: Blob): string {
  const cacheKey = makeScopedKey(userId, trackId);
  const cached = blobObjectUrlCache.get(cacheKey);
  if (cached && cached.size === blob.size && cached.type === blob.type) {
    return cached.url;
  }
  if (cached) {
    try {
      URL.revokeObjectURL(cached.url);
    } catch {}
  }
  const url = URL.createObjectURL(blob);
  blobObjectUrlCache.set(cacheKey, { size: blob.size, type: blob.type, url });
  return url;
}

function openChillyDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const oldVersion = event.oldVersion || 0;

      if (!db.objectStoreNames.contains(STORE_PIXEL_ART)) {
        db.createObjectStore(STORE_PIXEL_ART, { keyPath: 'key' });
      } else if (oldVersion < 2) {
        // Xóa key không gắn userId ở phiên bản cũ để tránh rò rỉ giữa tài khoản
        try {
          const tx = (event.target as IDBOpenDBRequest).transaction;
          tx?.objectStore(STORE_PIXEL_ART).delete(CUSTOM_ART_KEY);
        } catch {}
      }

      if (oldVersion < 2 && db.objectStoreNames.contains(STORE_TRACKS)) {
        // Tái tạo STORE_TRACKS theo storageKey = `${userId}:${id}` để cô lập hoàn toàn theo userId
        db.deleteObjectStore(STORE_TRACKS);
      }
      if (!db.objectStoreNames.contains(STORE_TRACKS)) {
        const trackStore = db.createObjectStore(STORE_TRACKS, { keyPath: 'storageKey' });
        trackStore.createIndex('userId', 'userId', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      } else if (oldVersion < 2) {
        try {
          const tx = (event.target as IDBOpenDBRequest).transaction;
          const settingsStore = tx?.objectStore(STORE_SETTINGS);
          settingsStore?.delete('last_sharpness');
          settingsStore?.delete('last_frame_mode');
        } catch {}
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open database'));
  });
}

/**
 * Lưu tệp ảnh Pixel Art tùy chỉnh của người dùng vào IndexedDB (gắn theo userId)
 */
export async function saveCustomPixelArtBlob(
  file: Blob | File,
  userId?: string | null
): Promise<string> {
  const uid = resolveUserId(userId);
  const directUrl = URL.createObjectURL(file);
  if (!uid) return directUrl;

  const db = await openChillyDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PIXEL_ART, 'readwrite');
    const store = tx.objectStore(STORE_PIXEL_ART);
    const record = {
      key: makeScopedKey(uid, CUSTOM_ART_KEY),
      userId: uid,
      blob: file,
      type: file.type || 'image/png',
      updatedAt: Date.now(),
    };
    const req = store.put(record);
    req.onsuccess = () => resolve(directUrl);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Đọc ảnh Pixel Art tùy chỉnh từ IndexedDB theo đúng userId
 */
export async function getCustomPixelArtBlob(
  userId?: string | null
): Promise<{ blob: Blob; url: string } | null> {
  const uid = resolveUserId(userId);
  if (!uid) return null;

  try {
    const db = await openChillyDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PIXEL_ART, 'readonly');
      const store = tx.objectStore(STORE_PIXEL_ART);
      const req = store.get(makeScopedKey(uid, CUSTOM_ART_KEY));
      req.onsuccess = () => {
        const record = req.result;
        if (record && record.blob) {
          const url = URL.createObjectURL(record.blob);
          resolve({ blob: record.blob, url });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Lỗi đọc ảnh pixel art từ IndexedDB:', err);
    return null;
  }
}

/**
 * Xóa ảnh Pixel Art tùy chỉnh của userId
 */
export async function removeCustomPixelArtBlob(userId?: string | null): Promise<void> {
  const uid = resolveUserId(userId);
  if (!uid) return;

  try {
    const db = await openChillyDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PIXEL_ART, 'readwrite');
      const store = tx.objectStore(STORE_PIXEL_ART);
      const req = store.delete(makeScopedKey(uid, CUSTOM_ART_KEY));
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Lỗi xóa ảnh pixel art:', err);
  }
}

/**
 * Lưu danh sách file nhạc người dùng tải từ máy vào IndexedDB + tải lên Cloudinary
 */
export async function saveCustomTrackFiles(
  files: File[],
  userId?: string | null
): Promise<ChillyTrack[]> {
  const uid = resolveUserId(userId);
  if (!uid) return [];

  const db = await openChillyDB();
  const savedTracks: ChillyTrack[] = [];

  for (const file of files) {
    const id = `track_custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Bài hát không tên';

    let cloudUrl: string | undefined;
    try {
      cloudUrl = await uploadAudioToCloudinary(file);
    } catch (err) {
      console.warn('Upload nhạc lên đám mây thất bại, tạm lưu ngoại tuyến trên máy:', err);
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_TRACKS);
      const record = {
        storageKey: makeScopedKey(uid, id),
        userId: uid,
        id,
        title: cleanName,
        artist: 'Thư viện của bạn',
        blob: file,
        cloudUrl: cloudUrl || '',
        url: cloudUrl || '',
        sourceType: 'local',
        mimeType: file.type || 'audio/mpeg',
        addedAt: Date.now(),
      };
      const req = store.put(record);
      req.onsuccess = () => {
        const objectUrl = getOrCreateCachedBlobUrl(uid, id, file);
        savedTracks.push({
          id,
          title: cleanName,
          artist: 'Thư viện của bạn',
          src: cloudUrl || objectUrl,
          cloudUrl,
          blobId: id,
          sourceType: 'local',
          addedAt: record.addedAt,
        });
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  return savedTracks;
}

/**
 * Đọc Blob gốc của một bài hát trong IndexedDB theo userId
 */
export async function getStoredTrackBlob(
  id: string,
  userId?: string | null
): Promise<{ blob: Blob; title: string } | null> {
  const uid = resolveUserId(userId);
  if (!uid) return null;

  try {
    const db = await openChillyDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_TRACKS);
      const req = store.get(makeScopedKey(uid, id));
      req.onsuccess = () => {
        const rec = req.result;
        if (rec && rec.userId === uid && rec.blob) {
          resolve({ blob: rec.blob, title: rec.title || 'track' });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

/**
 * Cập nhật cloudUrl cho bài hát đã lưu cục bộ theo userId
 */
export async function updateStoredTrackCloudUrl(
  id: string,
  cloudUrl: string,
  userId?: string | null
): Promise<void> {
  const uid = resolveUserId(userId);
  if (!uid) return;

  try {
    const db = await openChillyDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_TRACKS);
      const storageKey = makeScopedKey(uid, id);
      const getReq = store.get(storageKey);
      getReq.onsuccess = () => {
        const rec = getReq.result;
        if (!rec || rec.userId !== uid) {
          resolve();
          return;
        }
        rec.cloudUrl = cloudUrl;
        rec.url = cloudUrl;
        const putReq = store.put(rec);
        putReq.onsuccess = () => resolve();
        putReq.onerror = () => reject(putReq.error);
      };
      getReq.onerror = () => reject(getReq.error);
    });
  } catch (err) {
    console.warn('Lỗi cập nhật cloudUrl cho bài hát:', err);
  }
}

/**
 * Đồng bộ danh sách từ đám mây vào IndexedDB theo đúng userId (tuyệt đối không chạm dữ liệu tài khoản khác)
 */
export async function syncCloudTracksToIndexedDB(
  cloudTracks: ChillyTrack[],
  userId?: string | null
): Promise<ChillyTrack[]> {
  const uid = resolveUserId(userId);
  if (!uid) return [];

  try {
    const db = await openChillyDB();
    const existingRecords: any[] = await new Promise((resolve) => {
      const tx = db.transaction(STORE_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_TRACKS);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = req.result || [];
        resolve(all.filter((r: any) => r.userId === uid));
      };
      req.onerror = () => resolve([]);
    });

    const existingMap = new Map<string, any>(existingRecords.map((r) => [r.id, r]));
    const cloudIdSet = new Set(cloudTracks.map((t) => t.id));

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_TRACKS);

      for (const oldRec of existingRecords) {
        if (!cloudIdSet.has(oldRec.id)) {
          const hasLocalOnlyBlob = Boolean(oldRec.blob && !oldRec.cloudUrl);
          if (!hasLocalOnlyBlob) {
            store.delete(makeScopedKey(uid, oldRec.id));
          }
        }
      }

      for (const track of cloudTracks) {
        const prev = existingMap.get(track.id);
        store.put({
          storageKey: makeScopedKey(uid, track.id),
          userId: uid,
          id: track.id,
          title: track.title,
          artist: track.artist,
          src: track.src || track.cloudUrl || '',
          url: track.src || track.cloudUrl || '',
          cloudUrl: track.cloudUrl || (track.src?.startsWith('http') ? track.src : ''),
          coverUrl: track.coverUrl,
          sourceType: track.sourceType || (track.youtubeVideoId ? 'youtube' : 'url'),
          youtubeVideoId: track.youtubeVideoId,
          audiusTrackId: track.audiusTrackId,
          duration: track.duration,
          addedAt: track.addedAt || Date.now(),
          ...(prev?.blob ? { blob: prev.blob, mimeType: prev.mimeType } : {}),
        });
      }

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    return getAllStoredTracks(uid);
  } catch (err) {
    console.warn('Lỗi đồng bộ danh sách nhạc vào kho cục bộ:', err);
    return cloudTracks;
  }
}

/**
 * Lưu bài hát dạng Link URL bên ngoài theo userId
 */
export async function saveCustomUrlTrack(
  title: string,
  artist: string,
  url: string,
  userId?: string | null
): Promise<ChillyTrack> {
  const uid = resolveUserId(userId);
  const id = `track_url_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const cleanTitle = title.trim() || 'Nhạc Trực Tuyến';
  const cleanArtist = artist.trim() || 'Fae Stream';
  const cleanUrl = url.trim();
  const addedAt = Date.now();

  if (!uid) {
    return { id, title: cleanTitle, artist: cleanArtist, src: cleanUrl, addedAt };
  }

  const db = await openChillyDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_TRACKS, 'readwrite');
    const store = tx.objectStore(STORE_TRACKS);
    const record = {
      storageKey: makeScopedKey(uid, id),
      userId: uid,
      id,
      title: cleanTitle,
      artist: cleanArtist,
      url: cleanUrl,
      addedAt,
    };
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });

  return {
    id,
    title: cleanTitle,
    artist: cleanArtist,
    src: cleanUrl,
    addedAt,
  };
}

/**
 * Lưu một bài hát bất kỳ vào IndexedDB gắn với userId hiện tại
 */
export async function saveTrackToStorage(
  track: ChillyTrack,
  userId?: string | null
): Promise<void> {
  const uid = resolveUserId(userId);
  if (!uid) return;

  const db = await openChillyDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_TRACKS, 'readwrite');
    const store = tx.objectStore(STORE_TRACKS);
    const storageKey = makeScopedKey(uid, track.id);
    const getReq = store.get(storageKey);
    getReq.onsuccess = () => {
      const prev = getReq.result;
      const remoteUrl =
        track.cloudUrl ||
        (track.src && track.src.startsWith('http') ? track.src : '') ||
        prev?.cloudUrl ||
        '';
      const record = {
        storageKey,
        userId: uid,
        id: track.id,
        title: track.title,
        artist: track.artist,
        src: remoteUrl || track.src || '',
        url: remoteUrl || track.src || '',
        cloudUrl: remoteUrl,
        coverUrl: track.coverUrl,
        sourceType: track.sourceType || prev?.sourceType || 'url',
        youtubeVideoId: track.youtubeVideoId,
        audiusTrackId: track.audiusTrackId,
        duration: track.duration,
        addedAt: track.addedAt || prev?.addedAt || Date.now(),
        ...(prev?.blob ? { blob: prev.blob, mimeType: prev.mimeType } : {}),
      };
      const putReq = store.put(record);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

/**
 * Đọc tất cả bài hát của đúng userId lưu trữ trong IndexedDB
 */
export async function getAllStoredTracks(userId?: string | null): Promise<ChillyTrack[]> {
  const uid = resolveUserId(userId);
  if (!uid) return [];

  try {
    const db = await openChillyDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_TRACKS);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = (req.result || []).filter((r: any) => r.userId === uid);
        const tracks: ChillyTrack[] = records.map((rec: any) => {
          const remoteUrl =
            rec.cloudUrl ||
            (typeof rec.url === 'string' && rec.url.startsWith('http') ? rec.url : '') ||
            (typeof rec.src === 'string' && rec.src.startsWith('http') ? rec.src : '');
          let src = remoteUrl || rec.src || rec.url;
          if (rec.blob) {
            src = getOrCreateCachedBlobUrl(uid, rec.id, rec.blob);
          }
          return {
            id: rec.id,
            title: rec.title,
            artist: rec.artist || 'Cá nhân',
            src,
            cloudUrl: remoteUrl || undefined,
            blobId: rec.blob ? rec.id : undefined,
            coverUrl: rec.coverUrl,
            sourceType:
              rec.sourceType ||
              (rec.blob ? 'local' : rec.youtubeVideoId ? 'youtube' : 'url'),
            youtubeVideoId: rec.youtubeVideoId,
            audiusTrackId: rec.audiusTrackId,
            duration: rec.duration,
            addedAt: rec.addedAt || 0,
          };
        });
        resolve(tracks);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Lỗi đọc danh sách nhạc từ IndexedDB:', err);
    return [];
  }
}

/**
 * Xóa một bài hát theo ID của userId hiện tại
 */
export async function deleteStoredTrack(
  id: string,
  userId?: string | null
): Promise<void> {
  const uid = resolveUserId(userId);
  if (!uid) return;

  const cacheKey = makeScopedKey(uid, id);
  const cached = blobObjectUrlCache.get(cacheKey);
  if (cached) {
    try {
      URL.revokeObjectURL(cached.url);
    } catch {}
    blobObjectUrlCache.delete(cacheKey);
  }
  try {
    const db = await openChillyDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_TRACKS);
      const req = store.delete(makeScopedKey(uid, id));
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Lỗi xóa bài hát khỏi IndexedDB:', err);
  }
}

/**
 * Lưu cài đặt cá nhân gắn theo userId
 */
export async function saveChillySetting(
  key: string,
  value: any,
  userId?: string | null
): Promise<void> {
  const uid = resolveUserId(userId);
  if (!uid) return;

  try {
    const db = await openChillyDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SETTINGS, 'readwrite');
      const store = tx.objectStore(STORE_SETTINGS);
      const req = store.put({ key: makeScopedKey(uid, key), userId: uid, value });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Lỗi lưu cài đặt Chilly:', err);
  }
}

/**
 * Lấy cài đặt cá nhân gắn theo userId
 */
export async function getChillySetting<T>(
  key: string,
  defaultValue: T,
  userId?: string | null
): Promise<T> {
  const uid = resolveUserId(userId);
  if (!uid) return defaultValue;

  try {
    const db = await openChillyDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SETTINGS, 'readonly');
      const store = tx.objectStore(STORE_SETTINGS);
      const req = store.get(makeScopedKey(uid, key));
      req.onsuccess = () => {
        if (req.result && req.result.value !== undefined) {
          resolve(req.result.value as T);
        } else {
          resolve(defaultValue);
        }
      };
      req.onerror = () => resolve(defaultValue);
    });
  } catch {
    return defaultValue;
  }
}
