import { toast } from 'vue-sonner'

interface ErrorOptions {
  title?: string
  showToast?: boolean
}

export function useErrorHandler() {
  function handleError(error: unknown, options: ErrorOptions = {}) {
    const { title = 'Error', showToast = true } = options

    const message = getErrorMessage(error)

    console.error(title, error)

    if (showToast) {
      toast.error(title, {
        description: message,
      })
    }

    return message
  }

  function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message
    }

    if (typeof error === 'object' && error !== null) {
      const err = error as Record<string, unknown>
      if (typeof err.statusMessage === 'string') return err.statusMessage
      if (typeof err.message === 'string') return err.message
      if (typeof err.data === 'object' && err.data !== null) {
        const data = err.data as Record<string, unknown>
        if (typeof data.message === 'string') return data.message
      }
    }

    if (typeof error === 'string') {
      return error
    }

    return 'An unexpected error occurred'
  }

  function showSuccess(message: string, description?: string) {
    toast.success(message, { description })
  }

  function showError(message: string, description?: string) {
    toast.error(message, { description })
  }

  function showInfo(message: string, description?: string) {
    toast.info(message, { description })
  }

  return {
    handleError,
    getErrorMessage,
    showSuccess,
    showError,
    showInfo,
  }
}
