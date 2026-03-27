export interface VideoClipperState {
  // 当前上传的视频文件
  currentVideo: File | null

  // 剪辑配置
  clipConfig: {
    platform: 'douyin' | 'xiaohongshu' | 'wechat'
    quality: 'fast' | 'balanced' | 'high'
    splitStrategy: 'auto' | 'time' | 'speech'
    enableSubtitle: boolean
    enableWatermark: boolean
    watermarkFile: File | null
  }

  // 处理状态
  processingState: {
    isProcessing: boolean
    progress: number
    status: string
  }

  // 输出结果
  outputBlob: Blob | null

  // 错误信息
  error: string | null
}

export interface VideoInfo {
  duration: number
  width: number
  height: number
  fps: number
  bitrate: number
  format: string
  size: number
}

export interface ClipSegment {
  start: number
  end: number
  confidence: number
  type: 'speech' | 'action' | 'transition'
}

export interface PlatformSpecs {
  name: string
  aspectRatio: string
  maxDuration: number
  supportedFormats: string[]
  maxFileSize: number
  recommendedBitrate: number
  resolution: {
    min: { width: number; height: number }
    max: { width: number; height: number }
    recommended: { width: number; height: number }
  }
}
