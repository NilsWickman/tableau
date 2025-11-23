<script setup lang="ts">
import {
  FlexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useVueTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/vue-table'

const props = defineProps<{
  data: Record<string, unknown>[]
}>()

const search = ref('')
const sorting = ref<SortingState>([])

const columns = computed<ColumnDef<Record<string, unknown>>[]>(() => {
  if (props.data.length === 0) return []

  // Extract all unique keys from all rows
  const keys = new Set<string>()
  props.data.forEach((row) => {
    Object.keys(row).forEach((key) => keys.add(key))
  })

  return Array.from(keys).map((key) => ({
    accessorKey: key,
    header: key,
    cell: ({ getValue }) => {
      const value = getValue()
      if (value === null || value === undefined) return '-'
      if (typeof value === 'object') return JSON.stringify(value)
      return String(value)
    },
  }))
})

const table = useVueTable({
  get data() {
    return props.data
  },
  get columns() {
    return columns.value
  },
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  getSortedRowModel: getSortedRowModel(),
  state: {
    get sorting() {
      return sorting.value
    },
    get globalFilter() {
      return search.value
    },
  },
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  initialState: {
    pagination: {
      pageSize: 20,
    },
  },
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-4">
      <Input
        v-model="search"
        placeholder="Search all columns..."
        class="max-w-sm"
      />
      <div class="text-sm text-muted-foreground">
        {{ table.getFilteredRowModel().rows.length }} of {{ data.length }} rows
      </div>
    </div>

    <div class="rounded-md border overflow-auto">
      <Table class="table-fixed w-full">
        <TableHeader>
          <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <TableHead
              v-for="header in headerGroup.headers"
              :key="header.id"
              class="cursor-pointer select-none hover:bg-muted max-w-[200px] truncate"
              @click="header.column.getToggleSortingHandler()?.($event)"
            >
              <div class="flex items-center gap-1">
                <span class="truncate">
                  <FlexRender
                    :render="header.column.columnDef.header"
                    :props="header.getContext()"
                  />
                </span>
                <span v-if="header.column.getIsSorted() === 'asc'" class="shrink-0">↑</span>
                <span v-else-if="header.column.getIsSorted() === 'desc'" class="shrink-0">↓</span>
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="table.getRowModel().rows.length">
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
            >
              <TableCell
                v-for="cell in row.getVisibleCells()"
                :key="cell.id"
                class="max-w-[200px] truncate"
                :title="String(cell.getValue() ?? '')"
              >
                <FlexRender
                  :render="cell.column.columnDef.cell"
                  :props="cell.getContext()"
                />
              </TableCell>
            </TableRow>
          </template>
          <template v-else>
            <TableRow>
              <TableCell :colspan="columns.length" class="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <div class="flex items-center justify-between">
      <div class="text-sm text-muted-foreground">
        Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() }}
      </div>
      <div class="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="!table.getCanPreviousPage()"
          @click="table.previousPage()"
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="!table.getCanNextPage()"
          @click="table.nextPage()"
        >
          Next
        </Button>
      </div>
    </div>
  </div>
</template>
