"use client"

import { usePlayer } from "./player-context"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Rewind,
  FastForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Video,
  Music,
  Maximize2,
  Minimize2,
} from "lucide-react"
import { formatTime } from "@/lib/store"
import { cn } from "@/lib/utils"

export function PlayerBar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isShuffle,
    repeatMode,
    videoExpanded,
    togglePlay,
    seekTo,
    skipForward,
    skipBackward,
    nextTrack,
    previousTrack,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    setVideoExpanded,
  } = usePlayer()

  if (!currentTrack) {
    return (
      <div className="flex h-20 items-center justify-center border-t border-border bg-player text-player-foreground">
        <p className="text-sm text-muted-foreground">
          Upload a song and start playing
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-24 flex-col border-t border-border bg-player text-player-foreground">
      {/* Progress bar */}
      <div className="flex items-center gap-3 px-4 pt-2">
        <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
          {formatTime(currentTime)}
        </span>
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={0.1}
          onValueChange={([val]) => seekTo(val)}
          className="flex-1 [&_[data-slot=slider-track]]:h-1 [&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:size-3 [&_[data-slot=slider-thumb]]:border-primary"
        />
        <span className="w-10 text-xs tabular-nums text-muted-foreground">
          {formatTime(duration)}
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-1 items-center gap-4 px-4">
        {/* Left - Track info */}
        <div className="flex w-1/4 items-center gap-3 overflow-hidden">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-md",
              currentTrack.type === "video" ? "bg-primary/20" : "bg-secondary"
            )}
          >
            {currentTrack.type === "video" ? (
              <Video className="size-5 text-primary" />
            ) : (
              <Music className="size-5 text-primary" />
            )}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-sm font-medium text-foreground">
              {currentTrack.title}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {currentTrack.artist}
            </span>
          </div>
        </div>

        {/* Center - Playback controls */}
        <div className="flex flex-1 items-center justify-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleShuffle}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              isShuffle && "text-primary hover:text-primary"
            )}
          >
            <Shuffle className="size-4" />
            <span className="sr-only">Toggle shuffle</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={previousTrack}
            className="text-muted-foreground hover:text-foreground"
          >
            <SkipBack className="size-5" />
            <span className="sr-only">Previous track</span>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={skipBackward}
            className="text-muted-foreground hover:text-foreground"
          >
            <Rewind className="size-4" />
            <span className="sr-only">Skip backward 10 seconds</span>
          </Button>

          <Button
            variant="ghost"
            size="icon-lg"
            onClick={togglePlay}
            className="rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background"
          >
            {isPlaying ? (
              <Pause className="size-5" />
            ) : (
              <Play className="size-5 ml-0.5" />
            )}
            <span className="sr-only">{isPlaying ? "Pause" : "Play"}</span>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={skipForward}
            className="text-muted-foreground hover:text-foreground"
          >
            <FastForward className="size-4" />
            <span className="sr-only">Skip forward 10 seconds</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={nextTrack}
            className="text-muted-foreground hover:text-foreground"
          >
            <SkipForward className="size-5" />
            <span className="sr-only">Next track</span>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={cycleRepeat}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              repeatMode !== "off" && "text-primary hover:text-primary"
            )}
          >
            {repeatMode === "one" ? (
              <Repeat1 className="size-4" />
            ) : (
              <Repeat className="size-4" />
            )}
            <span className="sr-only">Repeat mode: {repeatMode}</span>
          </Button>
        </div>

        {/* Right - Volume + Video expand */}
        <div className="flex w-1/4 items-center justify-end gap-2">
          {currentTrack.type === "video" && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setVideoExpanded(!videoExpanded)}
              className="text-muted-foreground hover:text-foreground"
            >
              {videoExpanded ? (
                <Minimize2 className="size-4" />
              ) : (
                <Maximize2 className="size-4" />
              )}
              <span className="sr-only">Toggle video view</span>
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setVolume(volume === 0 ? 0.8 : 0)}
            className="text-muted-foreground hover:text-foreground"
          >
            {volume === 0 ? (
              <VolumeX className="size-4" />
            ) : (
              <Volume2 className="size-4" />
            )}
            <span className="sr-only">Toggle mute</span>
          </Button>

          <Slider
            value={[volume * 100]}
            max={100}
            step={1}
            onValueChange={([val]) => setVolume(val / 100)}
            className="w-24 [&_[data-slot=slider-track]]:h-1 [&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:size-3 [&_[data-slot=slider-thumb]]:border-primary"
          />
        </div>
      </div>
    </div>
  )
}
