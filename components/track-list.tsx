"use client"

import { usePlayer } from "./player-context"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Play,
  Pause,
  MoreHorizontal,
  Trash2,
  ListPlus,
  Video,
  Music,
  Minus,
} from "lucide-react"
import { formatTime } from "@/lib/store"
import type { Track } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useEffect, useRef } from "react"

interface TrackListProps {
  tracks: Track[]
  playlistId?: string
  showRemoveFromPlaylist?: boolean
}

export function TrackList({
  tracks,
  playlistId,
  showRemoveFromPlaylist,
}: TrackListProps) {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlay,
    playlists,
    addToPlaylist,
    removeFromPlaylist,
    removeTrack,
    updateTrackDuration,
  } = usePlayer()

  return (
    <div className="flex flex-col">
      {/* Header row */}
      <div className="flex items-center gap-4 border-b border-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <span className="w-10 text-center">#</span>
        <span className="flex-1">Title</span>
        <span className="w-20 text-right">Duration</span>
        <span className="w-10" />
      </div>

      {tracks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Music className="mb-3 size-12 opacity-40" />
          <p className="text-sm">No songs yet</p>
          <p className="text-xs mt-1">Upload some music to get started</p>
        </div>
      )}

      {tracks.map((track, index) => (
        <TrackRow
          key={track.id}
          track={track}
          index={index}
          allTracks={tracks}
          playlistId={playlistId}
          showRemoveFromPlaylist={showRemoveFromPlaylist}
          isCurrentTrack={currentTrack?.id === track.id}
          isPlaying={isPlaying && currentTrack?.id === track.id}
          onPlay={() => {
            if (currentTrack?.id === track.id) {
              togglePlay()
            } else {
              playTrack(track, tracks)
            }
          }}
          playlists={playlists}
          onAddToPlaylist={addToPlaylist}
          onRemoveFromPlaylist={removeFromPlaylist}
          onDelete={removeTrack}
          onDurationLoaded={updateTrackDuration}
        />
      ))}
    </div>
  )
}

interface TrackRowProps {
  track: Track
  index: number
  allTracks: Track[]
  playlistId?: string
  showRemoveFromPlaylist?: boolean
  isCurrentTrack: boolean
  isPlaying: boolean
  onPlay: () => void
  playlists: { id: string; name: string; trackIds: string[] }[]
  onAddToPlaylist: (playlistId: string, trackId: string) => void
  onRemoveFromPlaylist: (playlistId: string, trackId: string) => void
  onDelete: (trackId: string) => void
  onDurationLoaded: (trackId: string, duration: number) => void
}

function TrackRow({
  track,
  index,
  playlistId,
  showRemoveFromPlaylist,
  isCurrentTrack,
  isPlaying,
  onPlay,
  playlists,
  onAddToPlaylist,
  onRemoveFromPlaylist,
  onDelete,
  onDurationLoaded,
}: TrackRowProps) {
  const tempAudioRef = useRef<HTMLAudioElement | null>(null)

  // Load duration for tracks that don't have one
  useEffect(() => {
    if (track.duration > 0) return
    const audio = new Audio()
    audio.preload = "metadata"
    audio.src = track.url
    audio.addEventListener("loadedmetadata", () => {
      if (audio.duration && isFinite(audio.duration)) {
        onDurationLoaded(track.id, audio.duration)
      }
    })
    tempAudioRef.current = audio
    return () => {
      audio.src = ""
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.id, track.duration])

  return (
    <div
      className={cn(
        "group flex items-center gap-4 px-4 py-2.5 transition-colors hover:bg-secondary/50 cursor-pointer",
        isCurrentTrack && "bg-secondary/70"
      )}
      onDoubleClick={onPlay}
    >
      {/* Number / Play icon */}
      <div className="flex w-10 items-center justify-center">
        <button
          onClick={onPlay}
          className="flex items-center justify-center"
        >
          {isCurrentTrack && isPlaying ? (
            <Pause className="size-4 text-primary" />
          ) : (
            <>
              <span className={cn("text-sm group-hover:hidden", isCurrentTrack ? "text-primary" : "text-muted-foreground")}>
                {index + 1}
              </span>
              <Play className="hidden size-4 text-foreground group-hover:block" />
            </>
          )}
        </button>
      </div>

      {/* Title / Artist */}
      <div className="flex flex-1 items-center gap-3 overflow-hidden">
        <div
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded bg-secondary",
            isCurrentTrack && "bg-primary/20"
          )}
        >
          {track.type === "video" ? (
            <Video className={cn("size-4", isCurrentTrack ? "text-primary" : "text-muted-foreground")} />
          ) : (
            <Music className={cn("size-4", isCurrentTrack ? "text-primary" : "text-muted-foreground")} />
          )}
        </div>
        <div className="flex flex-col overflow-hidden">
          <span
            className={cn(
              "truncate text-sm font-medium",
              isCurrentTrack ? "text-primary" : "text-foreground"
            )}
          >
            {track.title}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {track.artist}
          </span>
        </div>
      </div>

      {/* Duration */}
      <span className="w-20 text-right text-sm text-muted-foreground">
        {track.duration > 0 ? formatTime(track.duration) : "--:--"}
      </span>

      {/* Actions */}
      <div className="w-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground"
            >
              <MoreHorizontal className="size-4" />
              <span className="sr-only">Track actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {playlists.length > 0 && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ListPlus className="size-4" />
                  Add to Playlist
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {playlists.map((pl) => (
                    <DropdownMenuItem
                      key={pl.id}
                      onClick={() => onAddToPlaylist(pl.id, track.id)}
                      disabled={pl.trackIds.includes(track.id)}
                    >
                      {pl.name}
                      {pl.trackIds.includes(track.id) && (
                        <span className="ml-auto text-xs text-muted-foreground">Added</span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}
            {showRemoveFromPlaylist && playlistId && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onRemoveFromPlaylist(playlistId, track.id)}
                >
                  <Minus className="size-4" />
                  Remove from Playlist
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(track.id)}
            >
              <Trash2 className="size-4" />
              Delete Song
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
