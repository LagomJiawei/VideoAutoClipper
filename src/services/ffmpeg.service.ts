import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'

export class FFmpegService {
  private ffmpeg: FFmpeg
  private isLoaded: boolean = false
  private progressCallback: ((progress: number) => void) | null = null

  constructor() {
    this.ffmpeg = new FFmpeg()
    this.setupProgressLogger()
  }

  private setupProgressLogger() {
    this.ffmpeg.on('log', ({ message }) => {
      console.log('[FFmpeg]', message)
    })

    this.ffmpeg.on('progress', ({ progress }) => {
      if (this.progressCallback) {
        this.progressCallback(Math.round(progress * 100))
      }
    })
  }

  async load() {
    if (this.isLoaded) return

    try {
      console.log('Starting to load FFmpeg from local files...')

      // Try both UMD and ESM formats
      const formats = [
        { name: 'UMD', path: '/ffmpeg/umd/' },
        { name: 'ESM', path: '/ffmpeg/esm/' }
      ]

      let lastError = null

      for (const format of formats) {
        try {
          console.log(`Trying ${format.name} format from: ${format.path}`)

          console.log(`Step 1: Loading ffmpeg-core.js (${format.name})...`)
          const coreUrl = await toBlobURL(`${format.path}ffmpeg-core.js`, 'text/javascript')
          console.log(`✓ ${format.name} ffmpeg-core.js loaded, blob URL:`, coreUrl)

          console.log(`Step 2: Loading ffmpeg-core.wasm (${format.name})...`)
          const wasmUrl = await toBlobURL(`${format.path}ffmpeg-core.wasm`, 'application/wasm')
          console.log(`✓ ${format.name} ffmpeg-core.wasm loaded, blob URL:`, wasmUrl)

          console.log(`Step 3: Calling ffmpeg.load() with ${format.name} format...`)
          await this.ffmpeg.load({
            coreURL: coreUrl,
            wasmURL: wasmUrl
          })
          console.log(`✓ ${format.name} ffmpeg.load() completed`)

          this.isLoaded = true
          console.log(`✓ FFmpeg ${format.name} initialization successful!`)
          return // Success, exit the function

        } catch (formatError) {
          console.warn(`✗ ${format.name} format failed:`, formatError?.message)
          lastError = formatError
        }
      }

      // If we get here, all formats failed
      throw new Error(`All formats failed. Last error: ${lastError?.message}`)

    } catch (error) {
      console.error('✗ FFmpeg loading failed!')
      console.error('Error details:', {
        message: error?.message,
        type: error?.constructor?.name,
        stack: error?.stack
      })
      throw error
    }
  }

  setProgressCallback(callback: (progress: number) => void) {
    this.progressCallback = callback
  }

  async writeFile(file: File, name: string) {
    if (!this.isLoaded) {
      throw new Error('FFmpeg is not loaded. Call load() first.')
    }

    const data = await fetchFile(file)
    await this.ffmpeg.writeFile(name, data)
  }

  async readFile(name: string): Promise<Uint8Array> {
    if (!this.isLoaded) {
      throw new Error('FFmpeg is not loaded. Call load() first.')
    }

    return await this.ffmpeg.readFile(name) as Uint8Array
  }

  async executeCommand(args: string[]) {
    if (!this.isLoaded) {
      throw new Error('FFmpeg is not loaded. Call load() first.')
    }

    console.log('Executing FFmpeg command:', args.join(' '))
    await this.ffmpeg.exec(args)
  }

  async extractAudio(videoName: string, audioName: string) {
    await this.executeCommand([
      '-i', videoName,
      '-vn', // No video
      '-acodec', 'copy',
      audioName
    ])
  }

  async extractVideoFrames(videoName: string, outputPattern: string, fps: number = 1) {
    await this.executeCommand([
      '-i', videoName,
      '-vf', `fps=${fps}`,
      outputPattern
    ])
  }

  async trimVideo(inputName: string, outputName: string, startTime: number, duration: number) {
    await this.executeCommand([
      '-i', inputName,
      '-ss', startTime.toString(),
      '-t', duration.toString(),
      '-c', 'copy',
      outputName
    ])
  }

  async resizeVideo(inputName: string, outputName: string, width: number, height: number) {
    await this.executeCommand([
      '-i', inputName,
      '-vf', `scale=${width}:${height}`,
      '-c:a', 'copy',
      outputName
    ])
  }

  async addSubtitles(
    inputName: string,
    outputName: string,
    subtitleFile: string,
    fontSize: number = 24,
    fontColor: string = 'white',
    position: string = 'bottom'
  ) {
    const subtitleFilter = `subtitles=${subtitleFile}:force_style='Fontsize=${fontSize},PrimaryColour=&H${fontColor},Alignment=2'`

    await this.executeCommand([
      '-i', inputName,
      '-vf', subtitleFilter,
      '-c:a', 'copy',
      outputName
    ])
  }

  async changeVideoSpeed(inputName: string, outputName: string, speed: number) {
    const videoSpeed = speed
    const audioSpeed = 1 / speed
    const atempo = audioSpeed >= 1 ? audioSpeed : `1/${Math.round(1 / audioSpeed)}`

    await this.executeCommand([
      '-i', inputName,
      '-filter:v', `setpts=${1 / videoSpeed}*PTS`,
      '-filter:a', `atempo=${atempo}`,
      outputName
    ])
  }

  async convertToMP4(inputName: string, outputName: string) {
    await this.executeCommand([
      '-i', inputName,
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '192k',
      outputName
    ])
  }

  async addWatermark(
    inputName: string,
    outputName: string,
    watermarkName: string,
    position: string = 'bottom_right'
  ) {
    const positions: Record<string, string> = {
      top_left: '10:10',
      top_right: 'main_w-overlay_w-10:10',
      bottom_left: '10:main_h-overlay_h-10',
      bottom_right: 'main_w-overlay_w-10:main_h-overlay_h-10',
      center: '(main_w-overlay_w)/2:(main_h-overlay_h)/2'
    }

    const positionStr = positions[position] || positions.bottom_right

    await this.executeCommand([
      '-i', inputName,
      '-i', watermarkName,
      '-filter_complex', `overlay=${positionStr}`,
      '-c:a', 'copy',
      outputName
    ])
  }

  async getVideoInfo(inputName: string): Promise<{
    duration: number
    width: number
    height: number
    fps: number
    bitrate: number
  }> {
    // Create a simple text file to store ffprobe output
    const infoFile = 'video_info.txt'

    await this.executeCommand([
      '-i', inputName,
      '-f', 'null',
      '-y',
      'dummy.mp4'
    ])

    // Note: This is a simplified version
    // In a real implementation, you might want to parse FFmpeg output
    // or use ffprobe to get detailed video information
    return {
      duration: 0,
      width: 1920,
      height: 1080,
      fps: 30,
      bitrate: 5000
    }
  }

  cleanup() {
    this.progressCallback = null
  }
}

export const ffmpegService = new FFmpegService()
