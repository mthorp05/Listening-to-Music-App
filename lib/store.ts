import type { Track, Playlist, RepeatMode, ViewType } from "./types"

const TRACKS_KEY = "mytune-tracks"
const PLAYLISTS_KEY = "mytune-playlists"

// We store metadata in localStorage (small JSON), actual files in Vercel Blob
export function loadTracks(): Track[] {
  if (typeof window === "undefined") return []
  try {
    const data = localStorage.getItem(TRACKS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveTracks(tracks: Track[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(TRACKS_KEY, JSON.stringify(tracks))
}

export function loadPlaylists(): Playlist[] {
  if (typeof window === "undefined") return []
  try {
    const data = localStorage.getItem(PLAYLISTS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function savePlaylists(playlists: Playlist[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists))
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
