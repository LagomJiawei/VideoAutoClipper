import { Card, Select, Switch, InputNumber, Alert, Radio, Slider, Upload, message, Row, Col } from 'antd'
import { useVideoClipperStore } from '../../store'
import ClipSettings from '../ClipSettings'
import { useState } from 'react'
import type { UploadProps } from 'antd'
import { UploadOutlined } from '@ant-design/icons'

const { Option } = Select

interface WatermarkConfig {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'
  size: number // 相对于原图的百分比
  opacity: number // 0-100
}

export default function EditorPanel() {
  const clipConfig = useVideoClipperStore((state) => state.clipConfig)
  const updateClipConfig = useVideoClipperStore((state) => state.updateClipConfig)
  const setWatermarkFile = useVideoClipperStore((state) => state.setWatermarkFile)

  const [watermarkConfig, setWatermarkConfig] = useState<WatermarkConfig>({
    position: 'bottom-right',
    size: 100,
    opacity: 80
  })

  const handleQualityChange = (value: 'fast' | 'balanced' | 'high') => {
    updateClipConfig({ quality: value })
  }

  const handleSplitStrategyChange = (value: 'auto' | 'time' | 'speech') => {
    updateClipConfig({ splitStrategy: value })
  }

  const handleSubtitleChange = (checked: boolean) => {
    updateClipConfig({ enableSubtitle: checked })
  }

  const handleWatermarkChange = (checked: boolean) => {
    updateClipConfig({ enableWatermark: checked })
    if (!checked) {
      setWatermarkFile(null)
    }
  }

  const handlePositionChange = (e: any) => {
    setWatermarkConfig({ ...watermarkConfig, position: e.target.value })
  }

  const handleSizeChange = (value: number) => {
    setWatermarkConfig({ ...watermarkConfig, size: value })
  }

  const handleOpacityChange = (value: number) => {
    setWatermarkConfig({ ...watermarkConfig, opacity: value })
  }

  const uploadWatermark: UploadProps = {
    name: 'watermark',
    accept: 'image/*', // 只接受图片文件
    maxCount: 1,
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/')
      if (!isImage) {
        message.error('请上传图片文件作为水印!')
        return false
      }

      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size > maxSize) {
        message.error('水印文件大小不能超过5MB!')
        return false
      }

      setWatermarkFile(file)
      message.success(`水印文件 ${file.name} 上传成功`)
      return false // Prevent auto upload
    },
    onRemove: () => {
      setWatermarkFile(null)
      message.info('水印已移除')
    }
  }

  return (
    <>
      <h2 className="text-lg font-semibold mb-4">剪辑设置</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            输出质量
          </label>
          <Select
            value={clipConfig.quality}
            onChange={handleQualityChange}
            className="w-full"
          >
            <Option value="fast">快速处理（较低质量）</Option>
            <Option value="balanced">平衡模式（推荐）</Option>
            <Option value="high">高质量输出</Option>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            剪辑策略
          </label>
          <Select
            value={clipConfig.splitStrategy}
            onChange={handleSplitStrategyChange}
            className="w-full"
          >
            <Option value="auto">智能剪辑（推荐）</Option>
            <Option value="time">按时间分割</Option>
            <Option value="speech">基于语音分析</Option>
          </Select>
        </div>

        {clipConfig.splitStrategy === 'time' && (
          <ClipSettings />
        )}

        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">启用字幕</span>
            <Switch
              checked={clipConfig.enableSubtitle}
              onChange={handleSubtitleChange}
            />
          </div>

          {clipConfig.enableSubtitle && (
            <>
              <Alert
                message="字幕功能说明"
                description="当前版本使用示例字幕进行演示。完整的自动语音识别功能将在后续版本中支持。"
                type="info"
                showIcon
                className="mb-2"
              />
              <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded mt-2">
                <p className="font-medium">💡 提示:</p>
                <ul className="mt-1 space-y-1">
                  <li>• 当前字幕为示例内容，用于演示功能</li>
                  <li>• 支持SRT字幕格式</li>
                  <li>• 未来将集成云端语音识别API（如OpenAI Whisper）</li>
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">添加水印</span>
              <Switch
                checked={clipConfig.enableWatermark}
                onChange={handleWatermarkChange}
              />
            </div>

            {clipConfig.enableWatermark && (
              <div className="border-t pt-3 mt-3 space-y-4">
                {/* 水印上传 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    水印图片 (PNG/JPG, 最大5MB)
                  </label>
                  <Upload {...uploadWatermark}>
                    <div className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-blue-400 transition-colors">
                      <UploadOutlined className="mr-2" />
                      <span>点击上传水印图片</span>
                    </div>
                  </Upload>
                  {clipConfig.watermarkFile ? (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ 已上传: {clipConfig.watermarkFile.name}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500 mt-1">
                      未选择水印图片
                    </p>
                  )}
                </div>

                {/* 水印位置 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    水印位置
                  </label>
                  <Radio.Group
                    value={watermarkConfig.position}
                    onChange={handlePositionChange}
                    className="grid grid-cols-3 gap-2"
                  >
                    <Radio value="top-left">左上</Radio>
                    <Radio value="top-center">中上</Radio>
                    <Radio value="top-right">右上</Radio>
                    <Radio value="center-left">左中</Radio>
                    <Radio value="center">居中</Radio>
                    <Radio value="center-right">右中</Radio>
                    <Radio value="bottom-left">左下</Radio>
                    <Radio value="bottom-center">中下</Radio>
                    <Radio value="bottom-right">右下</Radio>
                  </Radio.Group>
                </div>

                {/* 水印大小 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    水印大小: {watermarkConfig.size}%
                  </label>
                  <Slider
                    min={50}
                    max={200}
                    value={watermarkConfig.size}
                    onChange={handleSizeChange}
                    tooltip={{ formatter: (value) => `${value}%` }}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    相对于原图大小的百分比
                  </p>
                </div>

                {/* 水印透明度 */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    水印透明度: {watermarkConfig.opacity}%
                  </label>
                  <Slider
                    min={10}
                    max={100}
                    value={watermarkConfig.opacity}
                    onChange={handleOpacityChange}
                    tooltip={{ formatter: (value) => `${value}%` }}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    100%为不透明，10%为接近透明
                  </p>
                </div>

                {/* 预览提示 */}
                <div className="bg-blue-50 rounded p-3 mt-3">
                  <p className="text-xs text-blue-800 font-medium">💡 配置说明:</p>
                  <ul className="text-xs text-blue-700 mt-1 space-y-1">
                    <li>• 支持的图片格式: PNG(推荐)、JPG</li>
                    <li>• PNG格式支持透明背景</li>
                    <li>• 建议水印图片尺寸不小于200x200像素</li>
                    <li>• 处理后可在输出预览中查看效果</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
