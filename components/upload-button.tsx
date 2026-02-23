"use client"

import { useRef, useState } from "react"
import { usePlayer } from "./player-context"
import { Button } from "@/components/ui/button"
import { Upload, Loader2 } from "lucide-react"

export function UploadButton() {
  const { addTrack } = usePlayer()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState("")

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      setProgress(`Uploading ${i + 1}/${files.length}: ${file.name}`)

      try {
        const formData = new FormData()
        formData.append("file", file)

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!res.ok) {
          const err = await res.json()
          console.error("Upload failed:", err.error)
          continue
        }

        const track = await res.json()
        addTrack(track)
      } catch (error) {
        console.error("Upload error:", error)
      }
    }

    setUploading(false)
    setProgress("")
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,video/mp4,video/webm"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {uploading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Upload className="size-4" />
        )}
        {uploading ? "Uploading..." : "Upload Music"}
      </Button>
      {progress && (
        <span className="text-xs text-muted-foreground">{progress}</span>
      )}
    </div>
  )
}
