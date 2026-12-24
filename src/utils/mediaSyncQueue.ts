import { MemoryPhoto, Song } from '../types';

const PENDING_PHOTOS_KEY = 'nm_pending_cloud_photos_v1';
const PENDING_SONGS_KEY = 'nm_pending_cloud_songs_v1';

export function readPendingPhotosQueue(): MemoryPhoto[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_PHOTOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueuePendingPhoto(photo: MemoryPhoto): void {
  if (typeof window === 'undefined') return;
  try {
    const list = readPendingPhotosQueue().filter((p) => p.id !== photo.id);
    // Cap queue to prevent overflowing localStorage on mobile
    const next = [photo, ...list].slice(0, 20);
    window.localStorage.setItem(PENDING_PHOTOS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function dequeuePendingPhoto(photoId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const next = readPendingPhotosQueue().filter((p) => p.id !== photoId);
    window.localStorage.setItem(PENDING_PHOTOS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function readPendingSongsQueue(): Song[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueuePendingSong(song: Song): void {
  if (typeof window === 'undefined') return;
  try {
    const list = readPendingSongsQueue().filter((s) => s.id !== song.id);
    const next = [song, ...list].slice(0, 30);
    window.localStorage.setItem(PENDING_SONGS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function dequeuePendingSong(songId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const next = readPendingSongsQueue().filter((s) => s.id !== songId);
    window.localStorage.setItem(PENDING_SONGS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}
