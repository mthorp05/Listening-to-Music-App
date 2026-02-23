export interface Track {
  id: string
  title: string
  artist: string
  url: string
  type: "audio" | "video"
  duration: number
  uploadedAt: string
  size: number
  pathname: string
}

export interface Playlist {
  id: string
  name: string
  trackIds: string[]
  createdAt: string
}

export type RepeatMode = "off" | "all" | "one"

export type ViewType = "library" | "playlist"
