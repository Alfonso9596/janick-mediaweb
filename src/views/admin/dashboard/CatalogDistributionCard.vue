<script setup lang="ts">
import { Card, ProgressBar, Skeleton } from 'primevue'

defineProps<{
  loading: boolean
  items: { label: string; value: number; color: string }[]
}>()
</script>

<template>
  <Card class="catalog-chart">
    <template #title>
      <h2>Katalogverteilung</h2>
      <p>Anzahl Einträge nach Medientyp</p>
    </template>
    <template #content>
      <div v-if="loading" class="chart-loading">
        <Skeleton v-for="index in 6" :key="index" height="1.75rem" />
      </div>
      <div v-else class="chart-bars">
        <div v-for="item in items" :key="item.label" class="chart-row">
          <div class="chart-label">
            <span>{{ item.label }}</span
            ><strong>{{ item.value }}</strong>
          </div>
          <div class="chart-track">
            <ProgressBar
              :value="
                items.some((entry) => entry.value > 0)
                  ? (item.value / Math.max(...items.map((entry) => entry.value))) * 100
                  : 0
              "
              :showValue="false"
              :style="{ '--chart-color': item.color }"
            />
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>
