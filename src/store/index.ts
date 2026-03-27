import { create } from 'zustand'
import { VideoClipperState, VideoInfo } from '../types'

const initialState: Omit<VideoClipperState, 'actions'> = {
  currentVideo: null,
  clipConfig: {
    platform: 'douyin',
    quality: 'balanced',
    splitStrategy: 'auto',
    enableSubtitle: false,
    enableWatermark: false,
    watermarkFile: null
  },
  processingState: {
    isProcessing: false,
    progress: 0,
    status: ''
  },
  outputBlob: null,
  error: null
}

interface StoreState extends Omit<VideoClipperState, 'actions'> {
  // Video actions
  setCurrentVideo: (video: File | null) => void

  // Config actions
  updateClipConfig: (config: Partial<VideoClipperState['clipConfig']>) => void
  setWatermarkFile: (file: File | null) => void

  // Processing actions
  setProcessingState: (state: Partial<VideoClipperState['processingState']>) => void
  resetProcessingState: () => void

  // Output actions
  setOutputBlob: (blob: Blob | null) => void

  // Error actions
  setError: (error: string | null) => void
  clearError: () => void

  // Reset all state
  resetAll: () => void
}

export const useVideoClipperStore = create<StoreState>((set) => ({
  ...initialState,

  setCurrentVideo: (video) => {
    set({ currentVideo: video, error: null })

    // Auto-detect video info when video is set
    if (video) {
      const videoElement = document.createElement('video')
      videoElement.src = URL.createObjectURL(video)
      videoElement.onloadedmetadata = () => {
        console.log('Video metadata loaded:', {
          duration: videoElement.duration,
          width: videoElement.videoWidth,
          height: videoElement.videoHeight
        })
      }
    }
  },

  updateClipConfig: (config) => {
    set((state) => ({
      clipConfig: { ...state.clipConfig, ...config }
    }))
  },

  setWatermarkFile: (file) => {
    set((state) => ({
      clipConfig: { ...state.clipConfig, watermarkFile: file }
    }))
  },

  setProcessingState: (state) => {
    set((prevState) => ({
      processingState: { ...prevState.processingState, ...state }
    }))
  },

  resetProcessingState: () => {
    set({
      processingState: {
        isProcessing: false,
        progress: 0,
        status: ''
      },
      error: null
    })
  },

  setOutputBlob: (blob) => {
    set({ outputBlob: blob })
  },

  setError: (error) => {
    set({
      error,
      processingState: {
        isProcessing: false,
        progress: 0,
        status: '处理失败'
      }
    })
  },

  clearError: () => {
    set({ error: null })
  },

  resetAll: () => {
    set(initialState)
  }
}))

// Export for easier access in services
export const store = {
  setCurrentVideo: (video: File | null) => {
    useVideoClipperStore.getState().setCurrentVideo(video)
  },
  setProcessingState: (state: Partial<VideoClipperState['processingState']>) => {
    useVideoClipperStore.getState().setProcessingState(state)
  }
}
