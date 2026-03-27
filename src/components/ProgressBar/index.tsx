import { Progress } from 'antd'
import { useVideoClipperStore } from '../../store'

export default function ProgressBar() {
  const processingState = useVideoClipperStore((state) => state.processingState)

  if (!processingState.isProcessing && processingState.progress === 0) {
    return null
  }

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">处理进度</h2>

      <div>
        <div className="flex justify-between mb-2">
          <span className="text-sm text-gray-600">
            {processingState.status || '准备中...'}
          </span>
          <span className="text-sm font-medium">
            {processingState.progress}%
          </span>
        </div>

        <Progress
          percent={processingState.progress}
          strokeColor={{
            from: '#3b82f6',
            to: '#1d4ed8',
          }}
          status={processingState.progress === 100 ? 'success' : 'active'}
        />
      </div>

      {processingState.isProcessing && (
        <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
          <p className="text-sm text-yellow-800">
            提示：视频处理需要一些时间，请耐心等待。您可以在此期间浏览其他页面。
          </p>
        </div>
      )}

      {processingState.progress === 100 && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg">
          <p className="text-sm text-green-800">
            ✓ 视频处理完成！您可以预览和下载结果。
          </p>
        </div>
      )}
    </div>
  )
}
