<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps({
  error: Object as () => NuxtError,
})

const handleError = () => clearError({ redirect: '/' })

const statusCode = computed(() => props.error?.statusCode || 500)
const statusMessage = computed(() => {
  if (props.error?.statusMessage) return props.error.statusMessage

  switch (statusCode.value) {
    case 404:
      return 'Page Not Found'
    case 403:
      return 'Forbidden'
    case 500:
      return 'Internal Server Error'
    default:
      return 'An error occurred'
  }
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background">
    <div class="text-center space-y-6 p-8">
      <h1 class="text-6xl font-bold text-muted-foreground">
        {{ statusCode }}
      </h1>
      <h2 class="text-2xl font-semibold">
        {{ statusMessage }}
      </h2>
      <p v-if="error?.message && error.message !== statusMessage" class="text-muted-foreground max-w-md">
        {{ error.message }}
      </p>
      <Button @click="handleError">
        Go Home
      </Button>
    </div>
  </div>
</template>
