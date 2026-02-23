"use client"

import { usePlayer } from "./player-context"
import { TrackList } from "./track-list"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Shuffle, Play, ListMusic } from "lucide-react"
import { shuffleArray } from "@/lib/store"

export function PlaylistView() {
  const { currentPlaylistId, playlists, getPlaylistTracks, playTrack } = usePlayer()

  const playlist = playlists.find((p) => p.id === currentPlaylistId)
  const tracks = currentPlaylistId ? getPlaylistTracks(currentPlaylistId) : []

  if (!playlist) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <p>Select a playlist from the sidebar</p>
      </div>
    )
  }

  const handlePlayAll = () => {
    if (tracks.length === 0) return
    playTrack(tracks[0], tracks)
  }

  const handleShufflePlay = () => {
    if (tracks.length === 0) return
    const shuffled = shuffleArray(tracks)
    playTrack(shuffled[0], shuffled)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex flex-col gap-4 bg-card px-6 pt-6 pb-4">
        <div className="flex items-center gap-4">
          <div className="flex size-20 items-center justify-center rounded-lg bg-secondary">
            <ListMusic className="size-10 text-primary" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Playlist
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground text-balance">
              {playlist.name}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {tracks.length} {tracks.length === 1 ? "song" : "songs"}
            </p>
          </div>
        </div>

        {tracks.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              onClick={handlePlayAll}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Play className="size-4" />
              Play All
            </Button>
            <Button
              variant="outline"
              onClick={handleShufflePlay}
              className="border-border text-foreground hover:bg-secondary"
            >
              <Shuffle className="size-4" />
              Shuffle Play
            </Button>
          </div>
        )}
      </div>

      {/* Track list */}
      <ScrollArea className="flex-1">
        <TrackList
          tracks={tracks}
          playlistId={currentPlaylistId || undefined}
          showRemoveFromPlaylist
        />
      </ScrollArea>
    </div>
  )
}
