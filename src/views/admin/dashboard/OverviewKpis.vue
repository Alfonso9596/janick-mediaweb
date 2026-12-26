<script setup lang="ts">
import { Card, Skeleton } from 'primevue'

type Kpi = {
  label: string
  value: number
  detail: string
  icon: string
  iconClass: string
}

defineProps<{ kpis: Kpi[]; loading: boolean }>()
</script>

<template>
  <div v-if="loading" class="overview-grid">
    <Card v-for="index in 6" :key="index" class="kpi-card">
      <template #content>
        <Skeleton shape="circle" size="3rem" />
        <div class="kpi-skeleton">
          <Skeleton width="60%" height="0.75rem" />
          <Skeleton width="40%" height="2.25rem" />
          <Skeleton width="75%" height="0.75rem" />
        </div>
      </template>
    </Card>
  </div>
  <div v-else class="overview-grid">
    <Card v-for="kpi in kpis" :key="kpi.label" class="kpi-card">
      <template #content>
        <span class="kpi-icon" :class="kpi.iconClass"><i :class="kpi.icon"></i></span>
        <span class="kpi-content">
          <span class="kpi-label">{{ kpi.label }}</span>
          <span class="kpi-value">{{ kpi.value }}</span>
          <span class="kpi-detail">{{ kpi.detail }}</span>
        </span>
      </template>
    </Card>
  </div>
</template>
