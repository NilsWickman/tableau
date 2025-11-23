<script setup lang="ts">
import { useDatasetsStore } from '~/stores/datasets'
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertCircle,
} from 'lucide-vue-next'

const store = useDatasetsStore()

const url = ref('')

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

async function handleFetch() {
  if (!isValidUrl.value) return

  const dataset = await store.fetchDataset(url.value)

  if (dataset) {
    url.value = ''
  }
}

// Sorting
const sortKey = ref<string | null>(null)
const sortOrder = ref<'asc' | 'desc'>('asc')

function toggleSort(key: string) {
  if (sortKey.value === key) {
    if (sortOrder.value === 'asc') {
      sortOrder.value = 'desc'
    } else {
      sortKey.value = null
      sortOrder.value = 'asc'
    }
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

// Pagination
const pageSize = 20
const currentPage = ref(1)

const columns = computed(() => {
  if (!store.activeDataset || store.activeDataset.data.length === 0) return []
  return Object.keys(store.activeDataset.data[0] as Record<string, unknown>)
})

const sortedData = computed(() => {
  if (!store.activeDataset) return []
  const data = [...store.activeDataset.data] as Record<string, unknown>[]

  if (sortKey.value) {
    data.sort((a, b) => {
      const aVal = a[sortKey.value!]
      const bVal = b[sortKey.value!]

      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1

      let comparison = 0
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal
      } else {
        comparison = String(aVal).localeCompare(String(bVal))
      }

      return sortOrder.value === 'asc' ? comparison : -comparison
    })
  }

  return data
})

const totalPages = computed(() => Math.ceil(sortedData.value.length / pageSize))

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return sortedData.value.slice(start, start + pageSize)
})

// Reset page when data changes
watch(() => store.activeDataset?.id, () => {
  currentPage.value = 1
  sortKey.value = null
  sortOrder.value = 'asc'
})

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '-'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}
</script>

<template>
  <div class="flex flex-col h-screen">
    <div class="flex items-center gap-3 p-4 border-b shrink-0">
      <Input
        v-model="url"
        placeholder="Enter endpoint URL..."
        class="flex-1"
        :class="{ 'border-destructive': url && !isValidUrl }"
        @keydown.enter="handleFetch"
      />
      <Button
        :disabled="!isValidUrl || store.isLoading"
        @click="handleFetch"
      >
        <template v-if="store.isLoading">
          <span class="mr-2 animate-spin">⟳</span>
          Fetching...
        </template>
        <template v-else>
          Fetch
        </template>
      </Button>
    </div>

    <div class="flex-1 overflow-auto">
      <Table>
        <TableHeader class="sticky top-0 bg-background z-10">
          <TableRow>
            <TableHead v-if="!store.activeDataset" class="text-muted-foreground">
              Data will appear here
            </TableHead>
            <template v-else>
              <TableHead
                v-for="key in columns"
                :key="key"
                class="max-w-[200px] cursor-pointer select-none hover:bg-muted/50"
                @click="toggleSort(key)"
              >
                <div class="flex items-center gap-1">
                  <span class="truncate">{{ key }}</span>
                  <ArrowUp v-if="sortKey === key && sortOrder === 'asc'" class="h-4 w-4 shrink-0" />
                  <ArrowDown v-else-if="sortKey === key && sortOrder === 'desc'" class="h-4 w-4 shrink-0" />
                  <ArrowUpDown v-else class="h-4 w-4 shrink-0 opacity-30" />
                </div>
              </TableHead>
            </template>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="store.activeDataset && paginatedData.length">
            <TableRow v-for="(row, i) in paginatedData" :key="i">
              <TableCell
                v-for="key in columns"
                :key="key"
                class="max-w-[200px] truncate"
                :title="formatValue(row[key])"
              >
                {{ formatValue(row[key]) }}
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="store.error">
            <TableCell :colspan="columns.length || 1" class="h-32">
              <div class="flex flex-col items-center justify-center gap-2 text-destructive">
                <AlertCircle class="h-8 w-8" />
                <span>{{ store.error }}</span>
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-else>
            <TableCell :colspan="columns.length || 1" class="h-32 text-center text-muted-foreground">
              No data
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div v-if="store.activeDataset && totalPages > 1" class="flex items-center justify-between p-4 border-t shrink-0">
      <div class="text-sm text-muted-foreground">
        {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, sortedData.length) }} of {{ sortedData.length }}
      </div>
      <div class="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          :disabled="currentPage === 1"
          @click="currentPage = 1"
        >
          <ChevronsLeft class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          <ChevronLeft class="h-4 w-4" />
        </Button>
        <span class="px-3 text-sm">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <Button
          variant="outline"
          size="icon"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          <ChevronRight class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          :disabled="currentPage === totalPages"
          @click="currentPage = totalPages"
        >
          <ChevronsRight class="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
</template>
