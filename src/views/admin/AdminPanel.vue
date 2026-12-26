<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Button } from 'primevue'
import type { RecentComment } from '@/types/common'
import SystemStatusCard from '@/views/admin/dashboard/SystemStatusCard.vue'
import OverviewKpis from '@/views/admin/dashboard/OverviewKpis.vue'
import ActivityChartCard from '@/views/admin/dashboard/ActivityChartCard.vue'
import CatalogDistributionCard from '@/views/admin/dashboard/CatalogDistributionCard.vue'
import RecentAdditionsCard from '@/views/admin/dashboard/RecentAdditionsCard.vue'
import RecentCommentsCard from '@/views/admin/dashboard/RecentCommentsCard.vue'
import { getDashboardActivity, getDashboardOverview } from '@/api/networks/admin.network'

type Kpi = {
  label: string
  value: number
  detail: string
  icon: string
  iconClass: string
}

const loading = ref(true)
const loadError = ref(false)
const systemStatusCard = ref<InstanceType<typeof SystemStatusCard> | null>(null)
const latestComments = ref<(RecentComment & { mediaName?: string })[]>([])
const mediaNames = ref<Record<string, string>>({})
const catalogDistribution = ref<{ label: string; value: number; color: string }[]>([])
type RecentAddition = {
  id: number
  name: string
  category: string
  createdAt: string
  addedBy: string
  thumbnail?: string
  route: string
}
const recentAdditions = ref<RecentAddition[]>([])
const activityPeriod = ref(30)
const activityLoading = ref(true)

type ActivityPoint = {
  date: string
  catalog: number
  registrations: number
  comments: number
  activeUsers: number
}

const activityData = ref<ActivityPoint[]>([])
const kpis = ref<Kpi[]>([])

const fetchActivity = async () => {
  activityLoading.value = true

  try {
    const response = await getDashboardActivity({ days: activityPeriod.value })
    activityData.value =
      response && Array.isArray(response.points) ? (response.points as ActivityPoint[]) : []
  } catch (error) {
    console.error(error)
    activityData.value = []
  } finally {
    activityLoading.value = false
  }
}

const distributionColors: Record<string, string> = {
  MOVIE: '#3b82f6',
  SERIES: '#8b5cf6',
  GAME: '#10b981',
  MUSIC: '#ec4899',
  RECIPE: '#f97316',
  SOFTWARE: '#06b6d4',
}

const mediaType = ref<string>()
const recentAdditionsLimit = ref(10)
const recentCommentsLimit = ref(10)

const fetchOverview = async () => {
  loading.value = true
  loadError.value = false
  await systemStatusCard.value?.fetchStatus()

  try {
    const params: Record<string, string | number> = {
      recentAdditionsLimit: recentAdditionsLimit.value,
      recentCommentsLimit: recentCommentsLimit.value,
    }
    if (mediaType.value) {
      params.mediaType = mediaType.value
    }
    const response = await getDashboardOverview(params)
    if (!response) {
      throw new Error('Dashboard overview request failed')
    }

    const overview = response as {
      kpis: Record<string, number>
      catalogDistribution: { category?: string; mediaType?: string; label: string; count: number }[]
      recentAdditions: RecentAddition[]
      recentComments: (RecentComment & { mediaName?: string })[]
    }

    recentAdditions.value = overview.recentAdditions ?? []
    latestComments.value = overview.recentComments ?? []
    mediaNames.value = Object.fromEntries(
      latestComments.value
        .filter((comment) => comment.mediaName)
        .map((comment) => [`${comment.mediaType}:${comment.mediaId}`, comment.mediaName as string]),
    )
    catalogDistribution.value = (overview.catalogDistribution ?? []).map((item) => ({
      label: item.label,
      value: item.count,
      color: distributionColors[item.category ?? item.mediaType ?? ''] ?? '#64748b',
    }))

    kpis.value = [
      {
        label: 'Benutzer',
        value: overview.kpis.users,
        detail: 'Registrierte Konten',
        icon: 'pi pi-users',
        iconClass: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300',
      },
      {
        label: 'Katalogeinträge',
        value: overview.kpis.catalogEntries,
        detail: 'Über alle Kategorien',
        icon: 'pi pi-th-large',
        iconClass: 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300',
      },
      {
        label: 'Kategorien',
        value: overview.kpis.activeCategories,
        detail: 'Aktive Katalogbereiche',
        icon: 'pi pi-folder',
        iconClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
      },
      {
        label: 'Neu in 30 Tagen',
        value: overview.kpis.recentCatalogEntries30Days,
        detail: 'Hinzugefügt im Zeitraum',
        icon: 'pi pi-clock',
        iconClass: 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-300',
      },
      {
        label: 'Aktive Benutzer',
        value: overview.kpis.activeUsers30Days,
        detail: 'Login in den letzten 30 Tagen',
        icon: 'pi pi-bolt',
        iconClass: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300',
      },
      {
        label: 'Bewertungen',
        value: overview.kpis.ratings,
        detail: 'Abgegebene Bewertungen',
        icon: 'pi pi-star',
        iconClass: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-300',
      },
    ]
  } catch (error) {
    console.error(error)
    loadError.value = true
  } finally {
    loading.value = false
  }
}

const onMediaTypeChange = (value: string) => {
  mediaType.value = value || undefined
  fetchOverview()
}

const onRecentAdditionsLimitChange = (value: number) => {
  recentAdditionsLimit.value = value
  fetchOverview()
}

const onRecentCommentsLimitChange = (value: number) => {
  recentCommentsLimit.value = value
  fetchOverview()
}

const onActivityPeriodChange = (period: number) => {
  activityPeriod.value = period
  fetchActivity()
}

onMounted(() => {
  fetchOverview()
  fetchActivity()
})
</script>

<template>
  <div class="dashboard-page">
    <div class="overview-header">
      <div>
        <h1>Übersicht</h1>
        <p>Wichtige Kennzahlen der Plattform</p>
      </div>
      <Button
        rounded
        text
        icon="pi pi-refresh"
        :disabled="loading"
        aria-label="Kennzahlen aktualisieren"
        @click="fetchOverview"
        :loading="loading"
      />
    </div>

    <div v-if="loadError" class="error-banner">Kennzahlen konnten nicht geladen werden.</div>

    <SystemStatusCard ref="systemStatusCard" />
    <OverviewKpis :kpis="kpis" :loading="loading" />

    <div class="activity-layout">
      <ActivityChartCard
        :data="activityData"
        :loading="activityLoading"
        :period="activityPeriod"
        @update:period="onActivityPeriodChange"
      />
      <CatalogDistributionCard :items="catalogDistribution" :loading="loading" />
    </div>

    <div class="dashboard-columns">
      <RecentAdditionsCard
        :items="recentAdditions"
        :loading="loading"
        @update:mediaType="onMediaTypeChange"
        @update:limit="onRecentAdditionsLimitChange"
      />
      <RecentCommentsCard
        :comments="latestComments"
        :mediaNames="mediaNames"
        :loading="loading"
        @update:limit="onRecentCommentsLimitChange"
      />
    </div>
  </div>
</template>
