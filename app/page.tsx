"use client"

import { PlayerProvider, usePlayer } from "@/components/player-context"
import { AppSidebar } from "@/components/app-sidebar"
import { LibraryView } from "@/components/library-view"
import { PlaylistView } from "@/components/playlist-view"
import { PlayerBar } from "@/components/player-bar"
import { VideoOverlay } from "@/components/video-overlay"

function AppContent() {
  const { currentView, currentPlaylistId } = usePlayer()

  return (
    <div className="flex h-screen flex-col bg-background">
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <AppSidebar />

        {/* Main Content */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {currentView === "library" || !currentPlaylistId ? (
            <LibraryView />
          ) : (
            <PlaylistView />
          )}
        </main>
      </div>

      {/* Player Bar */}
      <PlayerBar />

      {/* Video Overlay */}
      <VideoOverlay />
    </div>
  )
}

export default function Page() {
  return (
    <PlayerProvider>
      <AppContent />
    </PlayerProvider>
  )
}
