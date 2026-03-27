import { Select, InputNumber } from 'antd'
import { transcriptionService } from '../../services/transcription.service'
import { useEffect, useState } from 'react'

const { Option } = Select

export default function SubtitleSettings() {
  const [languages, setLanguages] = useState<{ code: string; name: string }[]>([])

  useEffect(() => {
    setLanguages(transcriptionService.getSupportedLanguages())
  }, [])

  return (
    <div className="space-y-4 mt-4 p-4 bg-blue-50 rounded-lg">
      <h3 className="text-sm font-semibold text-gray-700">字幕设置</h3>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          语言
        </label>
        <Select defaultValue="zh-CN" className="w-full">
          {languages.map((lang) => (
            <Option key={lang.code} value={lang.code}>
              {lang.name}
            </Option>
          ))}
        </Select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          字体大小
        </label>
        <InputNumber defaultValue={24} min={12} max={48} className="w-full" addonAfter="px" />
      </div>

      <div className="text-xs text-gray-500">
        <p>• 支持中文、英文、日文等多种语言</p>
        <p>• 字幕样式可在视频处理后进行微调</p>
      </div>
    </div>
  )
}
