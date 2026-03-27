import { Card, Radio } from 'antd'
import { useVideoClipperStore } from '../../store'
import { PLATFORM_CONFIGS } from '../../services/video.service'

export default function PlatformSelector() {
  const currentPlatform = useVideoClipperStore((state) => state.clipConfig.platform)
  const updateClipConfig = useVideoClipperStore((state) => state.updateClipConfig)

  const platforms = [
    {
      key: 'douyin',
      name: '抖音',
      description: '竖屏 9:16，时长 ≤10分钟',
      icon: '🎵',
    },
    {
      key: 'xiaohongshu',
      name: '小红书',
      description: '竖屏 9:16，时长 ≤60秒',
      icon: '📝',
    },
    {
      key: 'wechat',
      name: '微信视频号',
      description: '支持竖屏/横屏，时长 ≤5分钟',
      icon: '💬',
    },
  ]

  const handlePlatformChange = (e: any) => {
    updateClipConfig({ platform: e.target.value })
  }

  const platformConfig = PLATFORM_CONFIGS[currentPlatform]

  return (
    <Card className="shadow-sm">
      <h2 className="text-lg font-semibold mb-4">选择平台</h2>

      <Radio.Group
        value={currentPlatform}
        onChange={handlePlatformChange}
        className="w-full"
      >
        <div className="space-y-3">
          {platforms.map((platform) => (
            <div
              key={platform.key}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                currentPlatform === platform.key
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => updateClipConfig({ platform: platform.key as any })}
            >
              <Radio value={platform.key} className="w-full">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{platform.icon}</span>
                  <div className="text-left">
                    <div className="font-medium">{platform.name}</div>
                    <div className="text-sm text-gray-500">{platform.description}</div>
                  </div>
                </div>
              </Radio>
            </div>
          ))}
        </div>
      </Radio.Group>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-medium text-blue-900 mb-2">
          {platformConfig.name} 技术规格
        </h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• 宽高比: {platformConfig.aspectRatio}</li>
          <li>• 最大时长: {platformConfig.maxDuration} 秒</li>
          <li>• 推荐码率: {platformConfig.recommendedBitrate} kbps</li>
          <li>• 支持格式: {platformConfig.supportedFormats.join(', ')}</li>
        </ul>
      </div>
    </Card>
  )
}
