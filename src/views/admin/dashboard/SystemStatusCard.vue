<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Card, Skeleton } from 'primevue'
import { http } from '@/api/http'

type SystemStatus = {
  api: { status: string }
  database: { status: string }
  storage: { fileCount: number; usedBytes: number }
}

const loading = ref(true)
const error = ref(false)
const status = ref<SystemStatus | null>(null)

const formatBytes = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** unitIndex).toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

const fetchStatus = async () => {
  loading.value = true
  error.value = false
  try {
    status.value = (await http.get('/status')).data
  } catch {
    error.value = true
    status.value = null
  } finally {
    loading.value = false
  }
}

onMounted(fetchStatus)

defineExpose({ fetchStatus })
</script>

<template>
  <Card class="system-status-card">
    <template #title>
      <div>
        <h2>Systemstatus</h2>
        <p>API, Datenbank und Speicher</p>
      </div>
    </template>
    <template #content>
      <div v-if="loading" class="status-grid">
        <div v-for="index in 4" :key="index" class="status-skeleton">
          <Skeleton width="4rem" height="0.75rem" />
          <Skeleton width="3.5rem" height="1.5rem" />
        </div>
      </div>
      <div v-else-if="error" class="status-error">Systemstatus konnte nicht geladen werden.</div>
      <div v-else-if="status" class="status-grid">
        <div class="status-item">
          <span>API</span>
          <i
            :class="
              status.api.status === 'UP'
                ? 'pi pi-check-circle status-up'
                : 'pi pi-times-circle status-down'
            "
            :title="status.api.status"
          />
        </div>
        <div class="status-item">
          <span>Datenbank</span>
          <i
            :class="
              status.database.status === 'UP'
                ? 'pi pi-check-circle status-up'
                : 'pi pi-times-circle status-down'
            "
            :title="status.database.status"
          />
        </div>
        <div class="status-item">
          <span>Dateien</span>
          <strong>{{ status.storage.fileCount }}</strong>
        </div>
        <div class="status-item">
          <span>Belegter Speicher</span>
          <strong>{{ formatBytes(status.storage.usedBytes) }}</strong>
        </div>
      </div>
    </template>
  </Card>
</template>
