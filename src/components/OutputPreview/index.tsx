import { Card, message } from 'antd'
import { useVideoClipperStore } from '../../store'
import { useRef, useState } from 'react'
import { videoService } from '../../services/video.service'

export default function OutputPreview() {
  const currentVideo = useVideoClipperStore((state) =>
    state.currentVideo
  )
  const clipConfig = useVideoClipperStore((state) =>
    state.clipConfig
  )
  const outputBlob = useVideoClipperStore((state) =>
    state.outputBlob
  )
  const [isProcessing, setIsProcessing] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleProcess = async () => {
    if (!currentVideo) {
      message.error('请先上传视频文件')
      return
    }

    if (!clipConfig.platform) {
      message.error('请选择目标平台')
      return
    }

    try {
      setIsProcessing(true)
      const result = await videoService.processVideo(
        currentVideo,
        clipConfig
      )

      useVideoClipperStore.getState().setOutputBlob(result)
      message.success('视频处理完成！')
    } catch (error) {
      console.error('视频处理失败:', error)
      message.error('视频处理失败，请重试')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!outputBlob) {
      message.error('没有可下载的视频')
      return
    }

    const url = URL.createObjectURL(outputBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `clipped_video_${Date.now()}.mp4`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    message.success('视频下载开始')
  }

  const outputUrl = outputBlob ? URL.createObjectURL(outputBlob) : null

  return (
    <Card className="shadow-sm">
      <h2 className="text-lg font-semibold mb-4">输出预览</h2>

      {outputBlob ? (
        <div className="space-y-4">
          <div>
            <video
              ref={videoRef}
              src={outputUrl || ''}
              controls
              className="w-full h-auto rounded-lg"
            />
          </div>

          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              ✓ 处理完成！视频已适配 {clipConfig.platform} 平台
            </p>
            <p className="text-xs text-green-600 mt-1">
              大小: {(outputBlob.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-200 rounded-lg h-48 flex items-center justify-center">
          <span className="text-gray-500">处理完成后显示预览</span>
        </div>
      )}

      <div className="mt-4 space-y-3">
        <button
          onClick={handleProcess}
          disabled={isProcessing || !currentVideo}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? '正在处理...' : '开始处理'}
        </button>

        <button
          onClick={handleDownload}
          disabled={!outputBlob}
          className="btn-secondary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          下载视频
        </button>
      </div>

      {!currentVideo && (
        <p className="text-xs text-gray-500 mt-2">
          请先上传视频文件
        </p>
      )}
    </Card>
  )
}
