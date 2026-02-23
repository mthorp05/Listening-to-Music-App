"use client"

import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from "react"
import type { Track, Playlist, RepeatMode, ViewType } from "@/lib/types"
import { loadTracks, saveTracks, loadPlaylists, savePlaylists, shuffleArray } from "@/lib/store"

interface PlayerState {
  tracks: Track[]
  playlists: Playlist[]
  currentTrack: Track | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isShuffle: boolean
  repeatMode: RepeatMode
  queue: Track[]
  queueIndex: number
  currentView: ViewType
  currentPlaylistId: string | null
  isUploading: boolean
  videoExpanded: boolean
}

interface PlayerContextType extends PlayerState {
  audioRef: React.RefObject<HTMLAudioElement | null>
  videoRef: React.RefObject<HTMLVideoElement | null>
  addTrack: (track: Track) => void
  removeTrack: (trackId: string) => void
  playTrack: (track: Track, trackList?: Track[]) => void
  togglePlay: () => void
  seekTo: (time: number) => void
  skipForward: () => void
  skipBackward: () => void
  nextTrack: () => void
  previousTrack: () => void
  setVolume: (vol: number) => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  createPlaylist: (name: string) => void
  deletePlaylist: (playlistId: string) => void
  renamePlaylist: (playlistId: string, name: string) => void
  addToPlaylist: (playlistId: string, trackId: string) => void
  removeFromPlaylist: (playlistId: string, trackId: string) => void
  setCurrentView: (view: ViewType) => void
  setCurrentPlaylistId: (id: string | null) => void
  setIsUploading: (uploading: boolean) => void
  setVideoExpanded: (expanded: boolean) => void
  updateTrackDuration: (trackId: string, duration: number) => void
  getPlaylistTracks: (playlistId: string) => Track[]
}

const PlayerContext = createContext<PlayerContextType | null>(null)

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider")
  return ctx
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [isShuffle, setIsShuffle] = useState(false)
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off")
  const [queue, setQueue] = useState<Track[]>([])
  const [queueIndex, setQueueIndex] = useState(-1)
  const [currentView, setCurrentView] = useState<ViewType>("library")
  const [currentPlaylistId, setCurrentPlaylistId] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [videoExpanded, setVideoExpanded] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  // Load from localStorage on mount, then sync with Vercel Blob
  useEffect(() => {
    const localTracks = loadTracks()
    setTracks(localTracks)
    setPlaylists(loadPlaylists())

    // Sync with Vercel Blob to pick up tracks uploaded from other devices
    fetch("/api/tracks")
      .then((res) => res.json())
      .then((data) => {
        if (data.files && Array.isArray(data.files)) {
          const blobUrls = new Set(data.files.map((f: { url: string }) => f.url))
          const localUrls = new Set(localTracks.map((t) => t.url))

          // Add any blob files not in local storage
          const newTracks: Track[] = data.files
            .filter((f: { url: string }) => !localUrls.has(f.url))
            .map((f: { url: string; pathname: string; size: number; uploadedAt: string }) => {
              const filename = f.pathname.replace("mytune/", "").replace(/\.[^.]+$/, "")
              const ext = f.pathname.split(".").pop()?.toLowerCase() || ""
              const isVideo = ["mp4", "webm", "mov"].includes(ext)
              return {
                id: crypto.randomUUID(),
                name: decodeURIComponent(filename),
                url: f.url,
                type: isVideo ? "video" : "audio",
                size: f.size,
                uploadedAt: f.uploadedAt,
              } as Track
            })

          // Remove local tracks whose blob URLs no longer exist (deleted from another device)
          const survivingTracks = localTracks.filter((t) => blobUrls.has(t.url))

          if (newTracks.length > 0 || survivingTracks.length !== localTracks.length) {
            const merged = [...newTracks, ...survivingTracks]
            setTracks(merged)
            saveTracks(merged)
          }
        }
      })
      .catch(() => {
        // Offline or API error - just use local data
      })
  }, [])

  // Persist tracks
  useEffect(() => {
    if (tracks.length > 0) saveTracks(tracks)
  }, [tracks])

  // Persist playlists
  useEffect(() => {
    if (playlists.length > 0) savePlaylists(playlists)
  }, [playlists])

  const getMediaElement = useCallback((): HTMLAudioElement | HTMLVideoElement | null => {
    if (currentTrack?.type === "video") return videoRef.current
    return audioRef.current
  }, [currentTrack])

  // Sync time updates
  useEffect(() => {
    const el = getMediaElement()
    if (!el) return

    const onTimeUpdate = () => setCurrentTime(el.currentTime)
    const onDurationChange = () => setDuration(el.duration)
    const onEnded = () => {
      if (repeatMode === "one") {
        el.currentTime = 0
        el.play()
      } else {
        nextTrackInternal()
      }
    }

    el.addEventListener("timeupdate", onTimeUpdate)
    el.addEventListener("durationchange", onDurationChange)
    el.addEventListener("ended", onEnded)

    return () => {
      el.removeEventListener("timeupdate", onTimeUpdate)
      el.removeEventListener("durationchange", onDurationChange)
      el.removeEventListener("ended", onEnded)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack, repeatMode, queue, queueIndex])

  const nextTrackInternal = useCallback(() => {
    if (queue.length === 0) return
    let nextIdx = queueIndex + 1
    if (nextIdx >= queue.length) {
      if (repeatMode === "all") {
        nextIdx = 0
      } else {
        setIsPlaying(false)
        return
      }
    }
    setQueueIndex(nextIdx)
    setCurrentTrack(queue[nextIdx])
    setIsPlaying(true)
  }, [queue, queueIndex, repeatMode])

  const addTrack = useCallback((track: Track) => {
    setTracks((prev) => {
      const updated = [track, ...prev]
      saveTracks(updated)
      return updated
    })
  }, [])

  const removeTrack = useCallback((trackId: string) => {
    setTracks((prev) => {
      const updated = prev.filter((t) => t.id !== trackId)
      saveTracks(updated)
      return updated
    })
    setPlaylists((prev) => {
      const updated = prev.map((p) => ({
        ...p,
        trackIds: p.trackIds.filter((id) => id !== trackId),
      }))
      savePlaylists(updated)
      return updated
    })
    if (currentTrack?.id === trackId) {
      setCurrentTrack(null)
      setIsPlaying(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack])

  const playTrack = useCallback((track: Track, trackList?: Track[]) => {
    const list = trackList || tracks
    let orderedList = [...list]
    if (isShuffle) {
      orderedList = shuffleArray(orderedList)
      // ensure clicked track is first
      const idx = orderedList.findIndex((t) => t.id === track.id)
      if (idx > 0) {
        ;[orderedList[0], orderedList[idx]] = [orderedList[idx], orderedList[0]]
      }
    }
    setQueue(orderedList)
    const newIdx = orderedList.findIndex((t) => t.id === track.id)
    setQueueIndex(newIdx >= 0 ? newIdx : 0)
    setCurrentTrack(track)
    setIsPlaying(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks, isShuffle])

  const togglePlay = useCallback(() => {
    if (!currentTrack) return
    setIsPlaying((prev) => !prev)
  }, [currentTrack])

  // Handle play/pause with media element
  useEffect(() => {
    const el = getMediaElement()
    if (!el || !currentTrack) return

    if (el.src !== currentTrack.url) {
      el.src = currentTrack.url
      el.load()
    }

    if (isPlaying) {
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentTrack])

  // When currentTrack changes, load new source
  useEffect(() => {
    if (!currentTrack) return

    // Pause the other element
    if (currentTrack.type === "video") {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ""
      }
      if (videoRef.current) {
        videoRef.current.src = currentTrack.url
        videoRef.current.volume = volume
        videoRef.current.load()
        if (isPlaying) videoRef.current.play().catch(() => {})
      }
    } else {
      if (videoRef.current) {
        videoRef.current.pause()
        videoRef.current.src = ""
      }
      if (audioRef.current) {
        audioRef.current.src = currentTrack.url
        audioRef.current.volume = volume
        audioRef.current.load()
        if (isPlaying) audioRef.current.play().catch(() => {})
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id])

  const seekTo = useCallback((time: number) => {
    const el = getMediaElement()
    if (el) {
      el.currentTime = time
      setCurrentTime(time)
    }
  }, [getMediaElement])

  const skipForward = useCallback(() => {
    const el = getMediaElement()
    if (el) {
      el.currentTime = Math.min(el.currentTime + 10, el.duration || 0)
    }
  }, [getMediaElement])

  const skipBackward = useCallback(() => {
    const el = getMediaElement()
    if (el) {
      el.currentTime = Math.max(el.currentTime - 10, 0)
    }
  }, [getMediaElement])

  const nextTrack = useCallback(() => {
    nextTrackInternal()
  }, [nextTrackInternal])

  const previousTrack = useCallback(() => {
    const el = getMediaElement()
    if (el && el.currentTime > 3) {
      el.currentTime = 0
      return
    }
    if (queue.length === 0) return
    let prevIdx = queueIndex - 1
    if (prevIdx < 0) {
      if (repeatMode === "all") {
        prevIdx = queue.length - 1
      } else {
        prevIdx = 0
      }
    }
    setQueueIndex(prevIdx)
    setCurrentTrack(queue[prevIdx])
    setIsPlaying(true)
  }, [getMediaElement, queue, queueIndex, repeatMode])

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol)
    if (audioRef.current) audioRef.current.volume = vol
    if (videoRef.current) videoRef.current.volume = vol
  }, [])

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => {
      const newVal = !prev
      if (newVal && queue.length > 0 && currentTrack) {
        const shuffled = shuffleArray(queue)
        const idx = shuffled.findIndex((t) => t.id === currentTrack.id)
        if (idx > 0) {
          ;[shuffled[0], shuffled[idx]] = [shuffled[idx], shuffled[0]]
        }
        setQueue(shuffled)
        setQueueIndex(0)
      }
      return newVal
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, currentTrack])

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === "off") return "all"
      if (prev === "all") return "one"
      return "off"
    })
  }, [])

  const createPlaylist = useCallback((name: string) => {
    const newPlaylist: Playlist = {
      id: crypto.randomUUID(),
      name,
      trackIds: [],
      createdAt: new Date().toISOString(),
    }
    setPlaylists((prev) => {
      const updated = [...prev, newPlaylist]
      savePlaylists(updated)
      return updated
    })
  }, [])

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((prev) => {
      const updated = prev.filter((p) => p.id !== playlistId)
      savePlaylists(updated)
      return updated
    })
    if (currentPlaylistId === playlistId) {
      setCurrentPlaylistId(null)
      setCurrentView("library")
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPlaylistId])

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    setPlaylists((prev) => {
      const updated = prev.map((p) => (p.id === playlistId ? { ...p, name } : p))
      savePlaylists(updated)
      return updated
    })
  }, [])

  const addToPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) => {
      const updated = prev.map((p) => {
        if (p.id === playlistId && !p.trackIds.includes(trackId)) {
          return { ...p, trackIds: [...p.trackIds, trackId] }
        }
        return p
      })
      savePlaylists(updated)
      return updated
    })
  }, [])

  const removeFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) => {
      const updated = prev.map((p) => {
        if (p.id === playlistId) {
          return { ...p, trackIds: p.trackIds.filter((id) => id !== trackId) }
        }
        return p
      })
      savePlaylists(updated)
      return updated
    })
  }, [])

  const updateTrackDuration = useCallback((trackId: string, dur: number) => {
    setTracks((prev) => {
      const updated = prev.map((t) => (t.id === trackId ? { ...t, duration: dur } : t))
      saveTracks(updated)
      return updated
    })
  }, [])

  const getPlaylistTracks = useCallback(
    (playlistId: string): Track[] => {
      const playlist = playlists.find((p) => p.id === playlistId)
      if (!playlist) return []
      return playlist.trackIds
        .map((id) => tracks.find((t) => t.id === id))
        .filter(Boolean) as Track[]
    },
    [playlists, tracks]
  )

  return (
    <PlayerContext.Provider
      value={{
        tracks,
        playlists,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isShuffle,
        repeatMode,
        queue,
        queueIndex,
        currentView,
        currentPlaylistId,
        isUploading,
        videoExpanded,
        audioRef,
        videoRef,
        addTrack,
        removeTrack,
        playTrack,
        togglePlay,
        seekTo,
        skipForward,
        skipBackward,
        nextTrack,
        previousTrack,
        setVolume,
        toggleShuffle,
        cycleRepeat,
        createPlaylist,
        deletePlaylist,
        renamePlaylist,
        addToPlaylist,
        removeFromPlaylist,
        setCurrentView,
        setCurrentPlaylistId,
        setIsUploading,
        setVideoExpanded,
        updateTrackDuration,
        getPlaylistTracks,
      }}
    >
      {children}
      <audio ref={audioRef} preload="metadata" />
      <video ref={videoRef} preload="metadata" className="hidden" />
    </PlayerContext.Provider>
  )
}
