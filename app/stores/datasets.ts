import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { toast } from 'vue-sonner'

export interface Dataset {
  id: string
  name: string
  url: string
  data: unknown[]
  fetchedAt: string
}

export const useDatasetsStore = defineStore('datasets', () => {
  const datasets = useLocalStorage<Dataset[]>('dataportalen-datasets', [])
  const activeDatasetId = useLocalStorage<string | null>('dataportalen-active-dataset', null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const activeDataset = computed(() => {
    if (!activeDatasetId.value) return null
    return datasets.value.find((d) => d.id === activeDatasetId.value) || null
  })

  function generateId(): string {
    return `dataset-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
  }

  function extractDataArray(response: unknown): unknown[] {
    // Handle different JSON structures
    if (Array.isArray(response)) {
      return response
    }

    if (response && typeof response === 'object') {
      const obj = response as Record<string, unknown>
      // Check common wrapper patterns
      if (Array.isArray(obj.data)) return obj.data
      if (obj.data && typeof obj.data === 'object') {
        const dataObj = obj.data as Record<string, unknown>
        // Handle nested data.concepts pattern from skills API
        if (Array.isArray(dataObj.concepts)) return dataObj.concepts
        // Return first array found in data object
        for (const value of Object.values(dataObj)) {
          if (Array.isArray(value)) return value
        }
      }
      // Check for results, items, or any array property at root
      if (Array.isArray(obj.results)) return obj.results
      if (Array.isArray(obj.items)) return obj.items

      // Last resort: find first array in root
      for (const value of Object.values(obj)) {
        if (Array.isArray(value)) return value
      }
    }

    return []
  }

  async function fetchDataset(url: string, name?: string): Promise<Dataset | null> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $fetch('/api/dataportalen', {
        query: { url },
      })

      const dataArray = extractDataArray(response.data)

      if (dataArray.length === 0) {
        error.value = 'No data array found in response'
        toast.error('Failed to fetch dataset', {
          description: 'No data array found in response',
        })
        return null
      }

      const dataset: Dataset = {
        id: generateId(),
        name: name || new URL(url).pathname.split('/').pop() || 'Unnamed Dataset',
        url,
        data: dataArray,
        fetchedAt: response.fetchedAt,
      }

      datasets.value.push(dataset)
      activeDatasetId.value = dataset.id

      return dataset
    } catch (err: unknown) {
      const fetchError = err as { statusMessage?: string; message?: string }
      error.value = fetchError.statusMessage || fetchError.message || 'Failed to fetch dataset'
      toast.error('Failed to fetch dataset', {
        description: error.value,
      })
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function refreshDataset(id: string): Promise<boolean> {
    const dataset = datasets.value.find((d) => d.id === id)
    if (!dataset) return false

    isLoading.value = true
    error.value = null

    try {
      const response = await $fetch('/api/dataportalen', {
        query: { url: dataset.url },
      })

      const dataArray = extractDataArray(response.data)
      dataset.data = dataArray
      dataset.fetchedAt = response.fetchedAt

      return true
    } catch (err: unknown) {
      const fetchError = err as { statusMessage?: string; message?: string }
      error.value = fetchError.statusMessage || fetchError.message || 'Failed to refresh dataset'
      toast.error('Failed to refresh dataset', {
        description: error.value,
      })
      return false
    } finally {
      isLoading.value = false
    }
  }

  function removeDataset(id: string): void {
    const index = datasets.value.findIndex((d) => d.id === id)
    if (index !== -1) {
      datasets.value.splice(index, 1)
      if (activeDatasetId.value === id) {
        activeDatasetId.value = datasets.value[0]?.id || null
      }
    }
  }

  function setActiveDataset(id: string): void {
    activeDatasetId.value = id
  }

  function renameDataset(id: string, name: string): void {
    const dataset = datasets.value.find((d) => d.id === id)
    if (dataset) {
      dataset.name = name
    }
  }

  return {
    datasets,
    activeDataset,
    activeDatasetId,
    isLoading,
    error,
    fetchDataset,
    refreshDataset,
    removeDataset,
    setActiveDataset,
    renameDataset,
  }
})
