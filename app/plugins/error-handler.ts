import { toast } from 'vue-sonner'

export default defineNuxtPlugin((nuxtApp) => {
  // Handle Vue rendering errors
  nuxtApp.vueApp.config.errorHandler = (error, instance, info) => {
    console.error('Vue error:', error)
    console.error('Component:', instance)
    console.error('Info:', info)

    toast.error('An unexpected error occurred', {
      description: error instanceof Error ? error.message : String(error),
    })
  }

  // Handle errors that propagate to the top level
  nuxtApp.hook('vue:error', (error, instance, info) => {
    console.error('Vue error (hook):', error)

    // Don't show toast for errors that will show the error page
    // (fatal errors are handled by error.vue)
  })

  // Handle app startup errors
  nuxtApp.hook('app:error', (error) => {
    console.error('App error:', error)
  })
})
