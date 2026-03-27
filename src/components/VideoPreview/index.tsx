import { useEffect, useRef, useState } from 'react'
import { useVideoClipperStore } from '../../store'
import { PlayCircleOutlined, PauseCircleOutlined } from '@ant-design/icons'

export default function VideoPreview() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const currentVideo = useVideoClipperStore((state) => state.currentVideo)
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  useEffect(() => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl)
    }

    if (currentVideo) {
      const url = URL.createObjectURL(currentVideo)
      setVideoUrl(url)
    } else {
      setVideoUrl(null)
    }

    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl)
      }
    }
  }, [currentVideo])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      video.pause()
    } else {
      video.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleEnded = () => {
    setIsPlaying(false)
    if (videoRef.current) {
      videoRef.current.currentTime = 0
    }
  }

  if (!currentVideo) {
    return (
      <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center">
        <span className="text-gray-500">请先上传视频</span>
      </div>
    )
  }

  return (
    <div className="relative">
      <video
        ref={videoRef}
        src={videoUrl || ''}
        className="w-full h-auto rounded-lg"
        onEnded={handleEnded}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      >
        Your browser does not support the video tag.
      </video>

      <div className="absolute bottom-4 left-4 right-4 flex justify-center">
        <button
          onClick={togglePlay}
          className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all"
        >
          {isPlaying ? (
            <PauseCircleOutlined className="text-2xl" />
          ) : (
            <PlayCircleOutlined className="text-2xl" />
          )}
        </button>
      </div>

      <div className="mt-3 text-sm text-gray-600">
        <p>文件名: {currentVideo.name}</p>
        <p>大小: {(currentVideo.size / 1024 / 1024).toFixed(2)} MB</p>
        <p>类型: {currentVideo.type}</p>
      </div>
    </div>
  )
}
