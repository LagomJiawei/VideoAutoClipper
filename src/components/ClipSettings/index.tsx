import { InputNumber } from 'antd'
import { useVideoClipperStore } from '../../store'

export default function ClipSettings() {
  const clipConfig = useVideoClipperStore((state) => state.clipConfig)
  const updateClipConfig = useVideoClipperStore((state) => state.updateClipConfig)

  const handleDurationChange = (value: number | null) => {
    if (value && value > 0) {
      updateClipConfig({ duration: value })
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        剪辑时长（秒）
      </label>
      <InputNumber
        min={5}
        max={300}
        value={clipConfig.duration || 15}
        onChange={handleDurationChange}
        className="w-full"
        addonAfter="秒"
      />
      <p className="text-xs text-gray-500 mt-1">
        设置每个片段的时长（5-300秒）
      </p>
    </div>
  )
}
