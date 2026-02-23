import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const allowedTypes = [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/ogg",
      "audio/flac",
      "audio/aac",
      "audio/m4a",
      "audio/x-m4a",
      "video/mp4",
      "video/webm",
      "video/ogg",
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "File type not supported. Please upload an audio or video file." },
        { status: 400 }
      )
    }

    const blob = await put(`mytune/${Date.now()}-${file.name}`, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    })

    const isVideo = file.type.startsWith("video/")

    const track = {
      id: crypto.randomUUID(),
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: "Me",
      url: blob.url,
      type: isVideo ? "video" : "audio",
      duration: 0,
      uploadedAt: new Date().toISOString(),
      size: file.size,
      pathname: blob.pathname,
    }

    return NextResponse.json(track)
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
