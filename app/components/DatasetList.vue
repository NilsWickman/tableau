<script setup lang="ts">
import { useDatasetsStore } from '~/stores/datasets'

const store = useDatasetsStore()

async function handleRefresh(id: string) {
  await store.refreshDataset(id)
}

function handleDelete(id: string) {
  store.removeDataset(id)
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleString()
}
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Saved Datasets</CardTitle>
      <CardDescription>
        {{ store.datasets.length }} dataset{{ store.datasets.length !== 1 ? 's' : '' }} saved
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div v-if="store.datasets.length === 0" class="text-center py-8 text-muted-foreground">
        No datasets yet. Add one above.
      </div>

      <div v-else class="space-y-2">
        <div
          v-for="dataset in store.datasets"
          :key="dataset.id"
          class="flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors"
          :class="{
            'bg-accent border-accent-foreground/20': store.activeDatasetId === dataset.id,
            'hover:bg-muted': store.activeDatasetId !== dataset.id,
          }"
          @click="store.setActiveDataset(dataset.id)"
        >
          <div class="flex-1 min-w-0">
            <div class="font-medium truncate">{{ dataset.name }}</div>
            <div class="text-xs text-muted-foreground truncate">
              {{ dataset.data.length }} items · {{ formatDate(dataset.fetchedAt) }}
            </div>
          </div>

          <div class="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              class="h-8 w-8"
              :disabled="store.isLoading"
              @click.stop="handleRefresh(dataset.id)"
            >
              <span :class="{ 'animate-spin': store.isLoading }">↻</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              class="h-8 w-8 text-destructive hover:text-destructive"
              @click.stop="handleDelete(dataset.id)"
            >
              ✕
            </Button>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
