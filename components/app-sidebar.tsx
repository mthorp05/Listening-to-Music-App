"use client"

import { useState } from "react"
import { usePlayer } from "./player-context"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Library,
  ListMusic,
  Plus,
  Music2,
  Trash2,
  Pencil,
  Check,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

export function AppSidebar() {
  const {
    playlists,
    currentView,
    currentPlaylistId,
    setCurrentView,
    setCurrentPlaylistId,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
  } = usePlayer()

  const [isCreating, setIsCreating] = useState(false)
  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")

  const handleCreate = () => {
    if (newName.trim()) {
      createPlaylist(newName.trim())
      setNewName("")
      setIsCreating(false)
    }
  }

  const handleRename = (id: string) => {
    if (editName.trim()) {
      renamePlaylist(id, editName.trim())
      setEditingId(null)
      setEditName("")
    }
  }

  return (
    <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 pt-6 pb-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
          <Music2 className="size-4 text-primary-foreground" />
        </div>
        <h1 className="text-lg font-bold tracking-tight text-sidebar-foreground">
          MyTune
        </h1>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 px-3">
        <button
          onClick={() => {
            setCurrentView("library")
            setCurrentPlaylistId(null)
          }}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            currentView === "library" && !currentPlaylistId
              ? "bg-sidebar-accent text-primary"
              : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
          )}
        >
          <Library className="size-5" />
          My Songs
        </button>
      </nav>

      {/* Playlists */}
      <div className="mt-6 flex flex-1 flex-col overflow-hidden px-3">
        <div className="flex items-center justify-between px-3 pb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Playlists
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsCreating(true)}
            className="text-muted-foreground hover:text-sidebar-foreground"
          >
            <Plus className="size-4" />
            <span className="sr-only">Create playlist</span>
          </Button>
        </div>

        {isCreating && (
          <div className="mb-2 flex items-center gap-1 px-1">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate()
                if (e.key === "Escape") {
                  setIsCreating(false)
                  setNewName("")
                }
              }}
              placeholder="Playlist name..."
              className="h-8 text-xs bg-sidebar-accent border-sidebar-border"
              autoFocus
            />
            <Button variant="ghost" size="icon-sm" onClick={handleCreate}>
              <Check className="size-3.5 text-primary" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                setIsCreating(false)
                setNewName("")
              }}
            >
              <X className="size-3.5" />
            </Button>
          </div>
        )}

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-0.5">
            {playlists.map((pl) => (
              <div
                key={pl.id}
                className={cn(
                  "group flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors cursor-pointer",
                  currentPlaylistId === pl.id
                    ? "bg-sidebar-accent text-primary"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
                onClick={() => {
                  if (editingId !== pl.id) {
                    setCurrentView("playlist")
                    setCurrentPlaylistId(pl.id)
                  }
                }}
              >
                <ListMusic className="size-4 shrink-0" />

                {editingId === pl.id ? (
                  <div className="flex flex-1 items-center gap-1">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(pl.id)
                        if (e.key === "Escape") {
                          setEditingId(null)
                          setEditName("")
                        }
                      }}
                      className="h-6 text-xs bg-sidebar-accent border-sidebar-border"
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRename(pl.id)
                      }}
                      className="size-6"
                    >
                      <Check className="size-3 text-primary" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <span className="flex-1 truncate">{pl.name}</span>
                    <div className="hidden items-center gap-0.5 group-hover:flex">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setEditingId(pl.id)
                          setEditName(pl.name)
                        }}
                        className="rounded p-0.5 hover:bg-sidebar-border"
                      >
                        <Pencil className="size-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deletePlaylist(pl.id)
                        }}
                        className="rounded p-0.5 hover:bg-sidebar-border text-destructive"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {playlists.length === 0 && !isCreating && (
              <p className="px-3 py-4 text-xs text-muted-foreground">
                No playlists yet. Click + to create one.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>
    </aside>
  )
}
