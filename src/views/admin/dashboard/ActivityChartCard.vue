<script setup lang="ts">
import { computed, ref } from 'vue'
import { Card, Select, Skeleton } from 'primevue'

type ActivityPoint = {
  date: string
  catalog: number
  registrations: number
  comments: number
  activeUsers: number
}

const props = defineProps<{ loading: boolean; data: ActivityPoint[]; period: number }>()
const emit = defineEmits<{ 'update:period': [value: number] }>()
const periodOptions = [
  { label: '30 Tage', value: 30 },
  { label: '90 Tage', value: 90 },
  { label: '365 Tage', value: 365 },
]
const series = [
  { key: 'catalog' as const, label: 'Neue Einträge', color: '#3b82f6' },
  { key: 'registrations' as const, label: 'Registrierungen', color: '#10b981' },
  { key: 'comments' as const, label: 'Kommentare', color: '#ec4899' },
  { key: 'activeUsers' as const, label: 'Aktive Benutzer', color: '#f97316' },
]
const tooltip = ref<{
  visible: boolean
  left: number
  top: number
  date: string
  label: string
  value: number
  color: string
}>({
  visible: false,
  left: 0,
  top: 0,
  date: '',
  label: '',
  value: 0,
  color: '',
})
const chartMax = computed(() =>
  Math.max(1, ...props.data.flatMap((point) => series.map((item) => point[item.key]))),
)
const x = (index: number) =>
  props.data.length <= 1 ? 45 : 45 + (index / (props.data.length - 1)) * 740
const y = (key: 'catalog' | 'registrations' | 'comments' | 'activeUsers', index: number) =>
  225 - (Number(props.data[index][key]) / chartMax.value) * 200
const points = (key: 'catalog' | 'registrations' | 'comments' | 'activeUsers') =>
  props.data.map((_, index) => `${x(index)},${y(key, index)}`).join(' ')
const showTooltip = (event: MouseEvent, item: (typeof series)[number], index: number) => {
  const bounds = (event.currentTarget as SVGElement).closest('.chart-body')?.getBoundingClientRect()
  tooltip.value = {
    visible: true,
    left: bounds ? event.clientX - bounds.left : event.offsetX,
    top: bounds ? event.clientY - bounds.top : event.offsetY,
    date: props.data[index].date,
    label: item.label,
    value: props.data[index][item.key],
    color: item.color,
  }
}
</script>

<template>
  <Card class="activity-chart">
    <template #title>
      <div class="header">
        <div>
          <h2>Wachstum & Aktivität</h2>
          <p>Tägliche Aktivitäten im ausgewählten Zeitraum</p>
        </div>
        <Select
          class="activity-period-select"
          overlayClass="activity-period-overlay"
          :modelValue="period"
          :options="periodOptions"
          optionLabel="label"
          optionValue="value"
          @update:modelValue="emit('update:period', $event)"
        />
      </div>
    </template>
    <template #content>
      <div v-if="loading" class="loading"><Skeleton height="12rem" /></div>
      <div v-else-if="data.length === 0" class="empty">
        Aktivitätsdaten konnten nicht geladen werden.
      </div>
      <div v-else class="chart-body">
        <div class="legend">
          <span v-for="item in series" :key="item.key"
            ><i :style="{ background: item.color }"></i>{{ item.label }}</span
          >
        </div>
        <div
          v-if="tooltip.visible"
          class="tooltip"
          :style="{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }"
        >
          <strong>{{ tooltip.date }}</strong
          ><span
            ><i :style="{ background: tooltip.color }"></i>{{ tooltip.label }}:
            {{ tooltip.value }}</span
          >
        </div>
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid meet" role="img">
          <line
            v-for="step in 5"
            :key="step"
            x1="45"
            x2="785"
            :y1="225 - (step - 1) * 50"
            :y2="225 - (step - 1) * 50"
            class="grid"
          />
          <text
            v-for="step in 5"
            :key="`label-${step}`"
            x="37"
            :y="229 - (step - 1) * 50"
            text-anchor="end"
            class="axis"
          >
            {{
              (chartMax * ((step - 1) / 4)).toFixed(
                Number.isInteger(chartMax * ((step - 1) / 4)) ? 0 : 1,
              )
            }}
          </text>
          <polyline
            v-for="item in series"
            :key="item.key"
            :points="points(item.key)"
            fill="none"
            :stroke="item.color"
            stroke-width="2"
          />
          <template v-for="item in series" :key="`points-${item.key}`">
            <circle
              v-for="(point, index) in data"
              :key="`${item.key}-${point.date}`"
              :cx="x(index)"
              :cy="y(item.key, index)"
              r="7"
              :fill="item.color"
              class="point"
              @mouseenter="showTooltip($event, item, index)"
              @mouseleave="tooltip.visible = false"
            />
          </template>
          <text x="45" y="252" class="axis">{{ data[0]?.date }}</text>
          <text x="415" y="252" text-anchor="middle" class="axis">
            {{ data[Math.floor(data.length / 2)]?.date }}
          </text>
          <text x="785" y="252" text-anchor="end" class="axis">
            {{ data[data.length - 1]?.date }}
          </text>
        </svg>
      </div>
    </template>
  </Card>
</template>
