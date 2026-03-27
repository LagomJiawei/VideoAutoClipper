import { ffmpegService } from './ffmpeg.service'
import { message } from 'antd'

export interface TranscriptionSegment {
  start: number
  end: number
  text: string
  confidence?: number
}

export interface TranscriptionConfig {
  language?: string
  enablePunctuation?: boolean
  enableSpeakerDiarization?: boolean
  maxAlternatives?: number
}

export class TranscriptionService {
  private static instance: TranscriptionService
  private useWebSpeechAPI: boolean = false

  static getInstance(): TranscriptionService {
    if (!TranscriptionService.instance) {
      TranscriptionService.instance = new TranscriptionService()
    }
    return TranscriptionService.instance
  }

  constructor() {
    // Check if Web Speech API is available
    this.useWebSpeechAPI = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
    console.log('Web Speech API available:', this.useWebSpeechAPI)
  }

  /**
   * Extract audio from video and transcribe it
   */
  async transcribeVideo(
    videoFile: File,
    config: TranscriptionConfig = {}
  ): Promise<TranscriptionSegment[]> {
    try {
      // Ensure FFmpeg is loaded
      if (!ffmpegService['isLoaded']) {
        await ffmpegService.load()
      }

      // Write video file to FFmpeg
      const videoName = `video_${Date.now()}.mp4`
      const audioName = `audio_${Date.now()}.wav`

      await ffmpegService.writeFile(videoFile, videoName)

      // Extract audio from video
      message.loading('正在提取音频...')
      await ffmpegService.executeCommand([
        '-i', videoName,
        '-vn', // No video
        '-acodec', 'pcm_s16le', // PCM audio
        '-ar', '16000', // Sample rate 16kHz
        '-ac', '1', // Mono
        audioName
      ])

      // Read the extracted audio
      const audioData = await ffmpegService.readFile(audioName)
      const audioBlob = new Blob([audioData], { type: 'audio/wav' })

      // Use Web Speech API for transcription
      if (this.useWebSpeechAPI) {
        return await this.transcribeWithWebSpeech(audioBlob, config)
      } else {
        // Fallback: Return mock transcription
        message.warning('浏览器不支持语音识别，使用模拟字幕')
        return this.generateMockTranscription(videoFile)
      }

    } catch (error) {
      console.error('Transcription error:', error)
      message.error('字幕生成失败，使用模拟字幕')
      return this.generateMockTranscription(videoFile)
    }
  }

  /**
   * Use Web Speech API for transcription
   */
  private async transcribeWithWebSpeech(
    audioBlob: Blob,
    config: TranscriptionConfig
  ): Promise<TranscriptionSegment[]> {
    return new Promise((resolve, reject) => {
      const SpeechRecognition = window['SpeechRecognition'] || window['webkitSpeechRecognition']
      const recognition = new SpeechRecognition()

      recognition.continuous = true
      recognition.interimResults = false
      recognition.lang = config.language || 'zh-CN'
      recognition.maxAlternatives = config.maxAlternatives || 1

      const results: TranscriptionSegment[] = []
      let currentTime = 0
      const chunkDuration = 5 // Assume 5 seconds per chunk for estimation

      recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          if (result.isFinal) {
            const transcript = result[0].transcript
            const confidence = result[0].confidence

            results.push({
              start: currentTime,
              end: currentTime + chunkDuration,
              text: transcript,
              confidence: confidence
            })

            currentTime += chunkDuration
          }
        }
      }

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        reject(new Error(`Speech recognition failed: ${event.error}`))
      }

      recognition.onend = () => {
        console.log('Speech recognition completed')
        resolve(results)
      }

      // Convert blob to data URL and then to audio element
      const reader = new FileReader()
      reader.onloadend = () => {
        const audio = new Audio(reader.result as string)
        audio.play().catch(e => console.warn('Audio play failed:', e))
        recognition.start()

        // Stop after the audio duration
        audio.onloadedmetadata = () => {
          setTimeout(() => {
            try {
              recognition.stop()
            } catch (e) {
              console.log('Recognition already stopped')
            }
          }, Math.min(audio.duration * 1000, 30000) + 1000) // Max 30 seconds for demo
        }
      }
      reader.readAsDataURL(audioBlob)
    })
  }

  /**
   * Generate SRT subtitle content from transcription segments
   */
  generateSRT(segments: TranscriptionSegment[]): string {
    let srtContent = ''

    segments.forEach((segment, index) => {
      const sequence = index + 1
      const startTime = this.formatTime(segment.start)
      const endTime = this.formatTime(segment.end)

      srtContent += `${sequence}\n${startTime} --> ${endTime}\n${segment.text}\n\n`
    })

    return srtContent.trim()
  }

  /**
   * Format seconds to SRT time format (HH:MM:SS,mmm)
   */
  private formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    const milliseconds = Math.floor((seconds % 1) * 1000)

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`
  }

  /**
   * Generate mock transcription for testing
   */
  private generateMockTranscription(videoFile: File): TranscriptionSegment[] {
    const duration = 30 // Assume 30 seconds for demo
    const segmentCount = Math.floor(duration / 5)
    const mockTexts = [
      '大家好，欢迎来到今天的视频。',
      '今天我们要分享一些有趣的内容。',
      '首先，让我们来看一下这个例子。',
      '通过这种方式，我们可以更好地理解。',
      '希望这个视频对你有所帮助。',
      '谢谢观看，我们下期再见！'
    ]

    const segments: TranscriptionSegment[] = []
    for (let i = 0; i < Math.min(segmentCount, mockTexts.length); i++) {
      segments.push({
        start: i * 5,
        end: (i + 1) * 5,
        text: mockTexts[i],
        confidence: 0.85 + Math.random() * 0.15
      })
    }

    return segments
  }

  /**
   * Check if transcription service is available
   */
  isAvailable(): boolean {
    return this.useWebSpeechAPI
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages(): Array<{ code: string; name: string }> {
    return [
      { code: 'zh-CN', name: '中文（简体）' },
      { code: 'zh-TW', name: '中文（繁體）' },
      { code: 'en-US', name: 'English (US)' },
      { code: 'en-GB', name: 'English (UK)' },
      { code: 'ja-JP', name: '日本語' },
      { code: 'ko-KR', name: '한국어' },
      { code: 'es-ES', name: 'Español' },
      { code: 'fr-FR', name: 'Français' },
      { code: 'de-DE', name: 'Deutsch' }
    ]
  }
}

export const transcriptionService = TranscriptionService.getInstance()
