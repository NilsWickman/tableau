<script setup lang="ts">
import { useDatasetsStore } from '~/stores/datasets'

const store = useDatasetsStore()

const url = ref('')
const name = ref('')

const allowedDomains = [
  'data.jobtechdev.se',
  'dataportalen.se',
  'data.arbetsformedlingen.se',
  'arbetsformedlingen.se',
]

const isValidUrl = computed(() => {
  if (!url.value) return false
  try {
    const parsed = new URL(url.value)
    return allowedDomains.some(
      (domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
    )
  } catch {
    return false
  }
})

async function handleSubmit() {
  if (!isValidUrl.value) return

  const dataset = await store.fetchDataset(url.value, name.value || undefined)

  if (dataset) {
    url.value = ''
    name.value = ''
  }
}
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Add Dataset</CardTitle>
      <CardDescription>
        Enter a URL from Swedish public data portals
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="space-y-2">
          <Label for="url">Endpoint URL</Label>
          <Input
            id="url"
            v-model="url"
            placeholder="https://data.jobtechdev.se/taxonomy/..."
            :class="{ 'border-destructive': url && !isValidUrl }"
          />
          <p v-if="url && !isValidUrl" class="text-sm text-destructive">
            URL must be from an allowed Swedish data portal
          </p>
        </div>

        <div class="space-y-2">
          <Label for="name">Dataset Name (optional)</Label>
          <Input
            id="name"
            v-model="name"
            placeholder="e.g. Skills, Occupations..."
          />
        </div>

        <Button
          type="submit"
          class="w-full"
          :disabled="!isValidUrl || store.isLoading"
        >
          <template v-if="store.isLoading">
            <span class="mr-2 h-4 w-4 animate-spin">⟳</span>
            Fetching...
          </template>
          <template v-else>
            Fetch Dataset
          </template>
        </Button>
      </form>
    </CardContent>
  </Card>
</template>
