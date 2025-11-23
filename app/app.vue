<script setup lang="ts">
import 'vue-sonner/style.css'

</script>

<template>
  <div class="min-h-screen">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster position="bottom-right" :rich-colors="true" />
  </div>
</template>
