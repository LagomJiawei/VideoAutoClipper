import { useState, useCallback } from 'react'
import { message } from 'antd'
import {
  SUPPORTED_VIDEO_FORMATS,
  MAX_FILE_SIZE,
  ERROR_MESSAGES
} from '../utils/constants'
import { useVideoClipperStore } from '../store'

interface UseVideoFileOptions {
  onFileSelect?: (file: File | null) => void
  validateFile?: boolean
}

export const useVideoFile = (options: UseVideoFileOptions = {}) => {
  const { onFileSelect, validateFile = true } = options
  const [isValidating, setIsValidating] = useState(false)
  const setCurrentVideo = useVideoClipperStore((state) => state.setCurrentVideo)

  const validateFileType = useCallback((file: File): boolean => {
    if (!SUPPORTED_VIDEO_FORMATS.includes(file.type)) {
      message.error(ERROR_MESSAGES.UNSUPPORTED_FORMAT)
      return false
    }
    return true
  }, [])

  const validateFileSize = useCallback((file: File): boolean => {
    if (file.size > MAX_FILE_SIZE) {
      message.error(ERROR_MESSAGES.FILE_TOO_LARGE)
      return false
    }
    return true
  }, [])

  const handleFileSelect = useCallback(
    (file: File | null) => {
      if (validateFile && file) {
        setIsValidating(true)

        if (!validateFileType(file)) {
          setIsValidating(false)
          return
        }

        if (!validateFileSize(file)) {
          setIsValidating(false)
          return
        }

        setIsValidating(false)
      }

      setCurrentVideo(file)
      onFileSelect?.(file)
    },
    [validateFile, onFileSelect, setCurrentVideo, validateFileType, validateFileSize]
  )

  return {
    handleFileSelect,
    isValidating,
    validateFileType,
    validateFileSize,
    SUPPORTED_VIDEO_FORMATS,
    MAX_FILE_SIZE
  }
}

interface UseVideoPreviewOptions {
  videoBlob: Blob | null
}

export const useVideoPreview = (options: UseVideoPreviewOptions) => {
  const { videoBlob } = options
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  useState(() => {
    if (videoBlob) {
      setVideoUrl(URL.createObjectURL(videoBlob))
    }
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl)
      }
    }
  })

  return { videoUrl }
}
interface UseProcessingOptions {
  onStart?: () => void
  onProgress?: (progress: number, status: string) => void
  onComplete?: (outputBlob: Blob) => void
  onError?: (error: Error) => void
}

export const useProcessing = (options: UseProcessingOptions = {}) => {
  const { onStart, onProgress, onComplete, onError } = options
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState<Error | null>(null)

  const startProcessing = useCallback(() => {
    setIsProcessing(true)
    setProgress(0)
    setStatus('正在准备...')
    setError(null)
    onStart?.()
  }, [onStart])

  const updateProgress = useCallback(
    (newProgress: number, newStatus: string) => {
      setProgress(newProgress)
      setStatus(newStatus)
      onProgress?.(newProgress, newStatus)
    },
    [onProgress]
  )

  const completeProcessing = useCallback(
    (outputBlob: Blob) => {
      setIsProcessing(false)
      setProgress(100)
      setStatus('处理完成！')
      onComplete?.(outputBlob)
    },
    [onComplete]
  )

  const failProcessing = useCallback(
    (processingError: Error) => {
      setIsProcessing(false)
      setError(processingError)
      setStatus('处理失败')
      onError?.(processingError)
    },
    [onError]
  )

  return {
    isProcessing,
    progress,
    status,
    error,
    startProcessing,
    updateProgress,
    completeProcessing,
    failProcessing
  }
}
