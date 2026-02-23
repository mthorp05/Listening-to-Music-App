"use client"

import { useEffect, useRef } from "react"
import { usePlayer } from "./player-context"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

export function VideoOverlay() {
  const { currentTrack, videoExpanded, setVideoExpanded, videoRef } = usePlayer()
  const containerRef = useRef<HTMLDivElement>(null)

  // Move the video element into the overlay when expanded
  useEffect(() => {
    if (!videoRef.current || !containerRef.current) return

    if (videoExpanded && currentTrack?.type === "video") {
      videoRef.current.className = "w-full h-full object-contain rounded-lg"
      containerRef.current.appendChild(videoRef.current)
    } else {
      videoRef.current.className = "hidden"
      // Move back to body
      document.body.appendChild(videoRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoExpanded, currentTrack?.id])

  if (!videoExpanded || !currentTrack || currentTrack.type !== "video") {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm">
      <div className="relative flex w-full max-w-4xl flex-col items-center gap-4 p-6">
        <div className="flex w-full items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {currentTrack.title}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setVideoExpanded(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" />
            <span className="sr-only">Close video</span>
          </Button>
        </div>
        <div
          ref={containerRef}
          className="aspect-video w-full overflow-hidden rounded-lg bg-secondary"
        />
      </div>
    </div>
  )
}
