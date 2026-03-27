// Platform presets and default values
export const SUPPORTED_VIDEO_FORMATS = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-ms-wmv',
  'video/mpeg',
  'video/3gpp',
  'video/3gpp2'
]

export const MAX_FILE_SIZE = 500 * 1024 * 1024 // 500MB

export const DURATION_OPTIONS = [15, 30, 60, 120, 180] // in seconds

export const QUALITY_PRESETS = {
  fast: {
    ffmpegPreset: 'ultrafast',
    crf: 28,
    maxBitrate: '2000k'
  },
  balanced: {
    ffmpegPreset: 'fast',
    crf: 23,
    maxBitrate: '4000k'
  },
  high: {
    ffmpegPreset: 'medium',
    crf: 18,
    maxBitrate: '8000k'
  }
}

export const DEFAULT_SUBTITLE_STYLE = {
  fontSize: 24,
  fontColor: 'white',
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  borderStyle: 1,
  outline: 1,
  shadow: 0,
  alignment: 2, // bottom center
  marginV: 20
}

export const SPEECH_CONFIG = {
  language: 'zh-CN',
  interimResults: false,
  maxAlternatives: 1
}

export const FFMPEG_CONFIG = {
  threadCount: navigator.hardwareConcurrency || 4,
  proxy: 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/',
  progressUpdateInterval: 100 // ms
}

export const ERROR_MESSAGES = {
  FFMPEG_NOT_LOADED: 'FFmpeg引擎未加载，请刷新页面重试',
  FILE_TOO_LARGE: `文件大小超过限制（最大${MAX_FILE_SIZE / 1024 / 1024}MB）`,
  UNSUPPORTED_FORMAT: '不支持的文件格式',
  PROCESSING_ERROR: '视频处理失败',
  NETWORK_ERROR: '网络连接错误',
  BROWSER_NOT_SUPPORTED: '当前浏览器不支持必要的功能',
  STORAGE_ERROR: '本地存储错误'
}

export const SUCCESS_MESSAGES = {
  VIDEO_UPLOADED: '视频上传成功',
  FFMPEG_LOADED: 'FFmpeg引擎加载成功',
  PROCESSING_COMPLETE: '视频处理完成',
  DOWNLOAD_STARTED: '视频下载开始',
  PRESET_SAVED: '预设模板已保存'
}
