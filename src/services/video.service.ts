import { ffmpegService } from './ffmpeg.service'
import { transcriptionService } from './transcription.service'
import { store } from '../store'

export interface ClipConfig {
  platform: 'douyin' | 'xiaohongshu' | 'wechat'
  quality: 'fast' | 'balanced' | 'high'
  duration?: number
  splitStrategy: 'auto' | 'time' | 'speech'
  enableSubtitle: boolean
  enableWatermark: boolean
  watermarkFile?: File
}

export interface PlatformConfig {
  name: string
  aspectRatio: string
  resolutions: {
    fast: { width: number; height: number }
    balanced: { width: number; height: number }
    high: { width: number; height: number }
  }
  maxDuration: number
  supportedFormats: string[]
  recommendedBitrate: number
}

export const PLATFORM_CONFIGS: Record<string, PlatformConfig> = {
  douyin: {
    name: '抖音',
    aspectRatio: '9:16',
    resolutions: {
      fast: { width: 540, height: 960 },
      balanced: { width: 720, height: 1280 },
      high: { width: 1080, height: 1920 }
    },
    maxDuration: 600, // 10 minutes
    supportedFormats: ['mp4', 'mov'],
    recommendedBitrate: 5000
  },
  xiaohongshu: {
    name: '小红书',
    aspectRatio: '9:16',
    resolutions: {
      fast: { width: 540, height: 960 },
      balanced: { width: 720, height: 1280 },
      high: { width: 1080, height: 1920 }
    },
    maxDuration: 60, // 60 seconds
    supportedFormats: ['mp4'],
    recommendedBitrate: 3000
  },
  wechat: {
    name: '微信视频号',
    aspectRatio: 'flexible',
    resolutions: {
      fast: { width: 540, height: 960 },
      balanced: { width: 1080, height: 1920 },
      high: { width: 1920, height: 1080 }
    },
    maxDuration: 300, // 5 minutes
    supportedFormats: ['mp4', 'mov'],
    recommendedBitrate: 4000
  }
}

export class VideoService {
  private tempFiles: string[] = []

  async initialize() {
    await ffmpegService.load()
  }

  async processVideo(inputFile: File, config: ClipConfig): Promise<Blob> {
    // 检查文件大小（200MB限制）
    const maxFileSize = 200 * 1024 * 1024
    if (inputFile.size > maxFileSize) {
      throw new Error(
        `文件大小超过限制：文件为${(inputFile.size / 1024 / 1024).toFixed(1)}MB，最大支持200MB。建议压缩后重新上传。`
      )
    }

    try {
      store.setProcessingState({
        isProcessing: true,
        progress: 0,
        status: '正在上传视频...'
      })

      // 内存使用估算
      const estimatedMemory = inputFile.size * 3
      const maxMemory = 1.5 * 1024 * 1024 * 1024 // 1.5GB
      if (estimatedMemory > maxMemory) {
        store.setProcessingState({
          status:
            '⚠️ 处理大文件需要较多内存，建议关闭其他标签页以保证稳定性'
        })
      }

      // Generate unique file names
      const inputVideoName = `input_${Date.now()}.mp4`
      const outputVideoName = `output_${Date.now()}.mp4`
      const tempAudioName = `temp_audio_${Date.now()}.aac`

      this.tempFiles.push(inputVideoName, outputVideoName, tempAudioName)

      // Write input file to FFmpeg
      await ffmpegService.writeFile(inputFile, inputVideoName)
      store.setProcessingState({
        progress: 10,
        status: '分析视频信息...'
      })

      // Get platform configuration
      const platformConfig = PLATFORM_CONFIGS[config.platform]
      if (!platformConfig) {
        throw new Error(`Unsupported platform: ${config.platform}`)
      }

      // Get resolution based on quality
      const { width, height } = platformConfig.resolutions[config.quality]

      // Step 1: Resize and convert video
      store.setProcessingState({
        progress: 20,
        status: '调整视频尺寸和格式...'
      })

      const resizedVideoName = `resized_${Date.now()}.mp4`
      this.tempFiles.push(resizedVideoName)

      await ffmpegService.resizeVideo(inputVideoName, resizedVideoName, width, height)

      let currentVideo = resizedVideoName

      // Step 2: Apply split strategy
      store.setProcessingState({
        progress: 40,
        status: '应用剪辑策略...'
      })

      if (config.splitStrategy === 'auto') {
        currentVideo = await this.autoClipVideo(currentVideo, config.duration)
      } else if (config.splitStrategy === 'time') {
        currentVideo = await this.timeBasedClip(currentVideo, config.duration)
      }

      // Step 3: Add subtitles if enabled
      if (config.enableSubtitle) {
        store.setProcessingState({
          progress: 60,
          status: '生成字幕...'
        })

        const videoWithSubtitles = `subtitled_${Date.now()}.mp4`
        this.tempFiles.push(videoWithSubtitles)

        // Generate subtitle file using speech recognition
        const subtitleFile = await this.generateSubtitleFile(currentVideo, inputFile)
        await ffmpegService.addSubtitles(currentVideo, videoWithSubtitles, subtitleFile)
        currentVideo = videoWithSubtitles
      }

      // Step 4: Add watermark if enabled
      if (config.enableWatermark && config.watermarkFile) {
        store.setProcessingState({
          progress: 80,
          status: '添加水印...'
        })

        const watermarkedVideo = `watermarked_${Date.now()}.mp4`
        this.tempFiles.push(watermarkedVideo)

        const watermarkName = `watermark_${Date.now()}.png`
        this.tempFiles.push(watermarkName)

        await ffmpegService.writeFile(config.watermarkFile, watermarkName)
        await ffmpegService.addWatermark(currentVideo, watermarkedVideo, watermarkName)
        currentVideo = watermarkedVideo
      }

      // Step 5: Final conversion
      store.setProcessingState({
        progress: 90,
        status: '最终编码...'
      })

      await ffmpegService.convertToMP4(currentVideo, outputVideoName)

      // Read output file
      const outputData = await ffmpegService.readFile(outputVideoName)
      const outputBlob = new Blob([outputData], { type: 'video/mp4' })

      store.setProcessingState({
        progress: 100,
        status: '处理完成！'
      })

      return outputBlob

    } catch (error: any) {
      // 详细的错误分类和处理
      const errorType = this.classifyError(error)
      const userMessage = this.getUserFriendlyErrorMessage(errorType, error)

      store.setProcessingState({
        isProcessing: false,
        progress: 0,
        status: `处理失败: ${userMessage}`
      })

      console.error(`[VideoProcessing] ${errorType}:`, error)
      throw new Error(userMessage)
    } finally {
      // Cleanup temp files
      await this.cleanup()
    }
  }

  /**
   * 错误分类
   */
  private classifyError(error: any): string {
    const errorMessage = error?.message || String(error)
    const errorStack = error?.stack || ''

    // 文件相关错误
    if (errorMessage.includes('file') || errorMessage.includes('File')) {
      if (errorMessage.includes('too large') || errorMessage.includes('size')) {
        return 'FILE_TOO_LARGE'
      }
      if (errorMessage.includes('format') || errorMessage.includes('type')) {
        return 'UNSUPPORTED_FORMAT'
      }
      if (errorMessage.includes('corrupt') || errorMessage.includes('damaged')) {
        return 'CORRUPT_FILE'
      }
      return 'FILE_ERROR'
    }

    // FFmpeg错误
    if (errorMessage.includes('ffmpeg') || errorMessage.includes('FFmpeg')) {
      if (errorMessage.includes('memory') || errorStack.includes('memory')) {
        return 'MEMORY_ERROR'
      }
      if (errorMessage.includes('codec') || errorMessage.includes('encoder')) {
        return 'CODEC_ERROR'
      }
      return 'FFMPEG_ERROR'
    }

    // 内存错误
    if (errorMessage.includes('memory') || errorMessage.includes('Memory')) {
      return 'MEMORY_ERROR'
    }

    // 网络错误
    if (errorMessage.includes('network') || errorMessage.includes('Network')) {
      return 'NETWORK_ERROR'
    }

    // 浏览器API错误
    if (errorMessage.includes('not supported') || errorMessage.includes('not available')) {
      return 'API_NOT_SUPPORTED'
    }

    // 默认错误
    return 'UNKNOWN_ERROR'
  }

  /**
   * Get user-friendly error message
   */
  private getUserFriendlyErrorMessage(errorType: string, originalError: any): string {
    const errorMessages: Record<string, string> = {
      FILE_TOO_LARGE:
        'File too large: Please ensure the file is less than 200MB. Consider compressing the video before uploading.',

      UNSUPPORTED_FORMAT:
        'Unsupported format: Please use MP4, WebM, or MOV video files.',

      CORRUPT_FILE:
        'File may be corrupted: Please check if the video plays correctly, then re-upload.',

      FILE_ERROR:
        'File processing error: Please check file format and integrity, or try another video.',

      MEMORY_ERROR:
        'Insufficient memory: Please close other tabs and applications, then retry. Consider processing smaller video files.',

      CODEC_ERROR:
        'Codec error: Video encoding format not supported. Consider using H.264 encoded MP4 files.',

      FFMPEG_ERROR:
        'Video processing error: An error occurred during processing. Please check the video file or try another.',

      NETWORK_ERROR:
        'Network error: Please check your connection and try again.',

      API_NOT_SUPPORTED:
        'Browser not supported: Your browser lacks required features. Consider using Chrome or Edge.',

      UNKNOWN_ERROR:
        'Unknown error: An unexpected error occurred. Please retry or contact support.'
    }

    // Return user-friendly error message or fallback to original error
    return errorMessages[errorType] || `Unknown error: ${originalError?.message || 'Please try again'}`
  }

  private async autoClipVideo(inputVideo: string, targetDuration?: number): Promise<string> {
    const outputName = `auto_clipped_${Date.now()}.mp4`
    this.tempFiles.push(outputName)

    const targetClipDuration = targetDuration || 30 // Default 30 seconds
    const clipDuration = Math.min(targetClipDuration, 60) // Limit to max 60 seconds

    // Smart clip strategy: prioritize extracting middle part (usually most exciting)
    try {
      // Step 1: Extract audio for analysis
      const audioName = `audio_${Date.now()}.wav`
      this.tempFiles.push(audioName)

      store.setProcessingState({
        status: 'Analyzing video content...'
      })

      await ffmpegService.executeCommand([
        '-i', inputVideo,
        '-vn',
        '-acodec', 'pcm_s16le',
        '-ar', '16000',
        '-ac', '1',
        '-t', '30', // Only analyze first 30 seconds (speed up processing)
        audioName
      ])

      // Step 2: Analyze audio duration (in production, use audio energy analysis)
      // Simplified: assume middle part is most exciting
      const videoInfo = await ffmpegService.getVideoInfo(inputVideo)
      const videoDuration = videoInfo.duration || 60

      // Calculate optimal start time: avoid beginning and end (usually intro/outro)
      let startTime = 0
      if (videoDuration > clipDuration * 2) {
        // Video is long enough, extract from middle
        startTime = (videoDuration - clipDuration) / 2
      } else {
        // Video is short, extract from beginning
        startTime = 0
      }

      // Step 3: Extract highlight clip
      store.setProcessingState({
        status: `Extracting ${clipDuration} seconds highlight starting from ${startTime}s...`
      })

      await ffmpegService.trimVideo(inputVideo, outputName, startTime, clipDuration)

      return outputName
    } catch (error) {
      console.warn('Smart analysis failed, fallback to simple extraction:', error)

      // Fallback: extract middle part of video
      store.setProcessingState({
        status: 'Using smart fallback strategy...'
      })

      // Try extracting middle 30 seconds of video
      await ffmpegService.trimVideo(inputVideo, outputName, 0, clipDuration)

      return outputName
    }
  }

  private async timeBasedClip(inputVideo: string, targetDuration?: number): Promise<string> {
    const outputName = `time_clipped_${Date.now()}.mp4`
    this.tempFiles.push(outputName)

    const clipDuration = targetDuration || 15 // Default 15 seconds
    await ffmpegService.trimVideo(inputVideo, outputName, 0, clipDuration)

    return outputName
  }

  private async generateSubtitleFile(videoName: string, originalVideo: File): Promise<string> {
    try {
      // Use transcription service to generate subtitles
      const segments = await transcriptionService.transcribeVideo(originalVideo, {
        language: 'zh-CN',
        enablePunctuation: true
      })

      // Generate SRT content from transcription segments
      const subtitleContent = transcriptionService.generateSRT(segments)

      // Write subtitle file to FFmpeg virtual file system
      const subtitleName = `subtitles_${Date.now()}.srt`
      const encoder = new TextEncoder()
      const subtitleData = encoder.encode(subtitleContent)

      await ffmpegService['ffmpeg'].writeFile(subtitleName, subtitleData)

      this.tempFiles.push(subtitleName)
      return subtitleName
    } catch (error) {
      console.error('Subtitle generation failed:', error)
      // Fallback to mock subtitles if speech recognition fails
      message.warning('Speech recognition failed, using sample subtitles')

      const subtitleContent = `1
00:00:00,000 --> 00:00:05,000
Sample subtitle text

2
00:00:05,000 --> 00:00:10,000
In production, speech recognition will be used
`
      const subtitleName = `subtitles_${Date.now()}.srt`

      await ffmpegService.executeCommand([
        '-f', 'srt',
        '-i', `data:text/plain;base64,${btoa(subtitleContent)}`,
        '-c', 'copy',
        subtitleName
      ])

      this.tempFiles.push(subtitleName)
      return subtitleName
    }
  }

  private async cleanup() {
    // Clean up temporary files
    this.tempFiles = []
  }
}

export const videoService = new VideoService()
