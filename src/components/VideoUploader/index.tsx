import { useState, useCallback } from 'react'
import { Upload, message } from 'antd'
import { InboxOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd'
import { useVideoClipperStore } from '../../store'
import { ffmpegService } from '../../services/ffmpeg.service'

// Debug: Log when the module loads
console.log('VideoUploader component loaded, ffmpegService:', ffmpegService)

const { Dragger } = Upload

interface VideoUploaderProps {
  onUpload?: (file: File) => void
}

export default function VideoUploader({ onUpload }: VideoUploaderProps) {
  const [isLoadingFFmpeg, setIsLoadingFFmpeg] = useState(false)
  const setCurrentVideo = useVideoClipperStore((state) => state.setCurrentVideo)

  const initializeFFmpeg = useCallback(async () => {
    setIsLoadingFFmpeg(true)
    try {
      console.log('Calling ffmpegService.load()...')
      await ffmpegService.load()
      console.log('ffmpegService.load() completed successfully')
      message.success('FFmpeg初始化成功')
    } catch (error) {
      console.error('FFmpeg initialization failed in component:', error)
      console.error('Error details:', error?.message)
      console.error('Full error:', error)
      message.error(`FFmpeg初始化失败: ${error?.message || '请查看控制台获取详细信息'}`)
    } finally {
      setIsLoadingFFmpeg(false)
    }
  }, [])

  const props: UploadProps = {
    name: 'video',
    multiple: false,
    accept: 'video/*',
    maxCount: 1,
    beforeUpload: (file) => {
      const isVideo = file.type.startsWith('video/')
      if (!isVideo) {
        message.error('请上传视频文件!')
        return Upload.LIST_IGNORE
      }

      const maxSize = 200 * 1024 * 1024 // 200MB限制
      if (file.size > maxSize) {
        message.error(
          `视频文件大小不能超过200MB!\n当前文件大小: ${(file.size / 1024 / 1024).toFixed(1)}MB\n\n原因: 浏览器内存限制，大尺寸文件可能导致处理失败。建议压缩后上传。`
        )
        return Upload.LIST_IGNORE
      }

      setCurrentVideo(file)
      onUpload?.(file)
      message.success(`视频 ${file.name} 上传成功`)
      return false // Prevent auto upload
    },
    onRemove: () => {
      setCurrentVideo(null)
      message.info('视频已移除')
    },
  }

  return (
    <div className="space-y-4">
      {isLoadingFFmpeg && (
        <div className="p-4 bg-blue-50 rounded-lg">
          <p className="text-blue-800">正在初始化视频处理引擎...</p>
        </div>
      )}

      <Dragger {...props}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined className="text-5xl text-primary-600" />
        </p>
        <p className="ant-upload-text text-lg font-semibold mb-2">
          点击或拖拽视频文件到此处上传
        </p>
        <p className="ant-upload-hint text-gray-600">
          支持格式：MP4, MOV, AVI, MKV 等常见视频格式<br />
          单个文件不超过 500MB
        </p>
      </Dragger>

      <div className="flex justify-center">
        <button
          onClick={initializeFFmpeg}
          className="btn-secondary text-sm"
          disabled={isLoadingFFmpeg}
        >
          初始化FFmpeg引擎
        </button>
      </div>

      <div className="text-center text-gray-500 text-sm">
        <p>提示：首次使用建议先点击初始化按钮以确保FFmpeg正确加载</p>
      </div>
    </div>
  )
}
