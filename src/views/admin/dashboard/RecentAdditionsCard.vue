<script setup lang="ts">
import { computed, ref } from 'vue'
import { Card, Column, DataTable, Select, Skeleton, type DataTableRowClickEvent } from 'primevue'
import { useRouter } from 'vue-router'
import { formatDate } from '@/helpers/format.helper'

type RecentAddition = {
  id: number
  name: string
  category: string
  createdAt: string
  addedBy: string
  thumbnail?: string
  route: string
}

const props = defineProps<{ loading: boolean; items: RecentAddition[] }>()
const emit = defineEmits<{
  'update:mediaType': [value: string]
  'update:limit': [value: number]
}>()
const router = useRouter()
const apiUrl = import.meta.env.VITE_API_URL
const category = ref('Alle')
const limit = ref(10)
const categories = ['Alle', 'Filme', 'Serien', 'Spiele', 'Musik', 'Rezepte', 'Software']
const mediaTypes: Record<string, string> = {
  Filme: 'MOVIE',
  Serien: 'SERIES',
  Spiele: 'GAME',
  Musik: 'MUSIC',
  Rezepte: 'RECIPE',
  Software: 'SOFTWARE',
}

const limitOptions = [
  { label: '10 Einträge', value: 10 },
  { label: '20 Einträge', value: 20 },
  { label: '50 Einträge', value: 50 },
]

const filtered = computed(() => props.items.slice(0, limit.value))

const onCategoryChange = (value: string) => {
  emit('update:mediaType', value === 'Alle' ? '' : (mediaTypes[value] ?? ''))
}

const onLimitChange = (value: number) => {
  emit('update:limit', value)
}

const onRowClick = (event: DataTableRowClickEvent) => {
  router.push(event.data.route)
}
</script>

<template>
  <Card class="recent-additions">
    <template #title>
      <div class="header">
        <div>
          <h2>Neueste Ergänzungen</h2>
          <p>Zuletzt hinzugefügte Katalogeinträge</p>
        </div>
        <div class="filters">
          <Select
            v-model="category"
            :options="categories"
            aria-label="Kategorie filtern"
            @change="onCategoryChange($event.value)"
          />
          <Select
            v-model="limit"
            :options="limitOptions"
            optionLabel="label"
            optionValue="value"
            aria-label="Anzahl Einträge"
            @change="onLimitChange($event.value)"
          />
        </div>
      </div>
    </template>
    <template #content>
      <div v-if="loading" class="loading">
        <Skeleton v-for="index in 4" :key="index" height="3.5rem" />
      </div>
      <div v-else-if="filtered.length === 0" class="empty">Keine Einträge verfügbar.</div>
      <DataTable
        v-else
        :value="filtered"
        dataKey="id"
        :rowHover="true"
        scrollable
        scrollHeight="28rem"
        selectionMode="single"
        @rowClick="onRowClick"
      >
        <Column header="Thumbnail">
          <template #body="{ data }">
            <img
              v-if="data.thumbnail"
              :src="`${apiUrl}/api/file?filename=${encodeURIComponent(data.thumbnail)}`"
              :alt="data.name"
              class="thumbnail"
            />
            <span v-else class="placeholder"><i class="pi pi-image"></i></span>
          </template>
        </Column>
        <Column field="name" header="Name">
          <template #body="{ data }">
            <strong>{{ data.name }}</strong>
          </template>
        </Column>
        <Column field="category" header="Kategorie" />
        <Column field="addedBy" header="Hinzugefügt von" />
        <Column field="createdAt" header="Erstelldatum">
          <template #body="{ data }">
            {{ formatDate(data.createdAt) }}
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>
