import type { ClipConfig } from './video.service'

export interface StorageData {
  userSettings: {
    theme: 'light' | 'dark'
    language: 'zh-CN' | 'en'
    autoSavePreset: boolean
  }
  presets: {
    [key: string]: ClipConfig
  }
  history: {
    id: string
    fileName: string
    processedAt: number
    platform: string
    duration: number
    size: number
  }[]
  ffmpegLoaded: boolean
}

const STORAGE_KEY = 'video-clipper-storage'
const MAX_HISTORY_ITEMS = 50

class StorageService {
  private data: StorageData

  constructor() {
    this.data = this.load()
  }

  private load(): StorageData {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.warn('Failed to load data from localStorage:', error)
    }

    // Return default data
    return {
      userSettings: {
        theme: 'light',
        language: 'zh-CN',
        autoSavePreset: false
      },
      presets: {
        'douyin-quick': {
          platform: 'douyin',
          quality: 'fast',
          splitStrategy: 'auto',
          enableSubtitle: false,
          enableWatermark: false,
          watermarkFile: null
        },
        'xiaohongshu-balanced': {
          platform: 'xiaohongshu',
          quality: 'balanced',
          splitStrategy: 'time',
          enableSubtitle: true,
          enableWatermark: false,
          watermarkFile: null
        }
      },
      history: [],
      ffmpegLoaded: false
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
    } catch (error) {
      console.error('Failed to save data to localStorage:', error)
    }
  }

  // User Settings
  getUserSettings() {
    return this.data.userSettings
  }

  updateUserSettings(settings: Partial<StorageData['userSettings']>) {
    this.data.userSettings = { ...this.data.userSettings, ...settings }
    this.save()
    return this.data.userSettings
  }

  // Presets
  getPresets() {
    return this.data.presets
  }

  getPreset(name: string) {
    return this.data.presets[name]
  }

  savePreset(name: string, config: ClipConfig) {
    this.data.presets[name] = config
    this.save()
    return config
  }

  deletePreset(name: string) {
    delete this.data.presets[name]
    this.save()
  }

  // Processing History
  getHistory() {
    return this.data.history
  }

  addToHistory(fileName: string, platform: string, duration: number, size: number) {
    const historyItem = {
      id: Date.now().toString(),
      fileName,
      processedAt: Date.now(),
      platform,
      duration,
      size
    }

    this.data.history.unshift(historyItem)

    // Limit history size
    if (this.data.history.length > MAX_HISTORY_ITEMS) {
      this.data.history = this.data.history.slice(0, MAX_HISTORY_ITEMS)
    }

    this.save()
    return historyItem
  }

  clearHistory() {
    this.data.history = []
    this.save()
  }

  // FFmpeg Status
  isFFmpegLoaded() {
    return this.data.ffmpegLoaded
  }

  setFFmpegLoaded(loaded: boolean) {
    this.data.ffmpegLoaded = loaded
    this.save()
  }

  // Export/Import
  exportData(): string {
    return JSON.stringify(this.data, null, 2)
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData)
      if (this.validateData(data)) {
        this.data = data
        this.save()
        return true
      }
    } catch (error) {
      console.error('Failed to import data:', error)
    }
    return false
  }

  private validateData(data: any): data is StorageData {
    return (
      data &&
      typeof data === 'object' &&
      data.userSettings &&
      data.presets &&
      data.history &&
      typeof data.ffmpegLoaded === 'boolean'
    )
  }

  // Clear all data
  clearAll(): void {
    this.data = {
      userSettings: {
        theme: 'light',
        language: 'zh-CN',
        autoSavePreset: false
      },
      presets: {},
      history: [],
      ffmpegLoaded: false
    }
    this.save()
  }
}

export const storageService = new StorageService()
