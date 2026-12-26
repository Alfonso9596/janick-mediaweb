<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth.store'
import { getPageableMovies } from '@/api/networks/movies.network'
import { getPageableSeries } from '@/api/networks/series.network'
import { getPageableGames } from '@/api/networks/games.network'
import { getPageableMusic } from '@/api/networks/music.network'
import { getPageableRecipes } from '@/api/networks/recipes.network'
import { getPageableSoftwares } from '@/api/networks/softwares.network'
import { formatDate } from '@/helpers/format.helper'
import type { DashboardItem, Category, User } from '@/types/common'

const apiUrl = import.meta.env.VITE_API_URL
const authStore = useAuthStore()
const loading = ref(false)
const loadError = ref(false)
const recentItems = ref<DashboardItem[]>([])
const topRatedItems = ref<DashboardItem[]>([])
const categories = ref<Category[]>([])

watch(
  () => authStore.accessToken,
  () => {
    fetchDashboard()
  },
)

const displayName = computed(() => {
  const subject = authStore.decodedToken?.sub
  return typeof subject === 'string' && subject ? subject : 'Besucher'
})

const toDashboardItem = (
  item: {
    id: number
    name: string
    posterFilepath?: string
    ratingValue?: number
    createdAt: string
    user: User
  },
  category: string,
  path: string,
  icon: string,
): DashboardItem => ({
  ...item,
  category,
  path: `${path}/${item.id}`,
  icon,
})

const fetchDashboard = async () => {
  if (!authStore.isTokenValid(authStore.decodedToken)) {
    return
  }
  loading.value = true
  loadError.value = false

  const catalogRequests = [
    {
      label: 'Filme',
      path: '/movies',
      icon: 'fa-film',
      color: '#2563eb',
      request: getPageableMovies,
    },
    {
      label: 'Serien',
      path: '/series',
      icon: 'fa-tv',
      color: '#7c3aed',
      request: getPageableSeries,
    },
    {
      label: 'Spiele',
      path: '/games',
      icon: 'fa-gamepad',
      color: '#059669',
      request: getPageableGames,
    },
    {
      label: 'Musik',
      path: '/music',
      icon: 'fa-music',
      color: '#db2777',
      request: getPageableMusic,
    },
    {
      label: 'Rezepte',
      path: '/recipes',
      icon: 'fa-utensils',
      color: '#ea580c',
      request: getPageableRecipes,
    },
    {
      label: 'Software',
      path: '/softwares',
      icon: 'fa-laptop-code',
      color: '#0891b2',
      request: getPageableSoftwares,
    },
  ]

  try {
    const responses = await Promise.all(
      catalogRequests.map((catalog) =>
        Promise.all([
          catalog.request({ page: '0', pageSize: '1', sortBy: 'id', sortDir: 'desc' }),
          catalog.request({ page: '0', pageSize: '8', sortBy: 'createdAt', sortDir: 'desc' }),
          catalog.request({ page: '0', pageSize: '6', sortBy: 'ratingValue', sortDir: 'desc' }),
        ]),
      ),
    )

    categories.value = catalogRequests.map((catalog, index) => ({
      label: catalog.label,
      path: catalog.path,
      icon: catalog.icon,
      count: responses[index][0]?.totalElements ?? 0,
      color: catalog.color,
    }))

    recentItems.value = responses
      .flatMap(([, recentResponse], index) =>
        (recentResponse?.content ?? []).map(
          (item: {
            id: number
            name: string
            posterFilepath?: string
            ratingValue?: number
            createdAt: string
            user: User
          }) =>
            toDashboardItem(
              item,
              catalogRequests[index].label,
              catalogRequests[index].path,
              catalogRequests[index].icon,
            ),
        ),
      )
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 8)

    topRatedItems.value = responses
      .flatMap(([, , topResponse], index) =>
        (topResponse?.content ?? []).map(
          (item: {
            id: number
            name: string
            posterFilepath?: string
            ratingValue?: number
            createdAt: string
            user: User
          }) =>
            toDashboardItem(
              item,
              catalogRequests[index].label,
              catalogRequests[index].path,
              catalogRequests[index].icon,
            ),
        ),
      )
      .sort((a, b) => (b.ratingValue ?? 0) - (a.ratingValue ?? 0))
      .slice(0, 8)
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
}

const totalItems = computed(() =>
  categories.value.reduce((total, category) => total + category.count, 0),
)

const posterUrl = (item: DashboardItem) =>
  item.posterFilepath ? `${apiUrl}/api/file?filename=${item.posterFilepath}` : undefined

onMounted(fetchDashboard)
</script>

<template>
  <main v-if="authStore.isTokenValid(authStore.decodedToken)" class="dashboard">
    <section class="dashboard-hero">
      <div>
        <p class="eyebrow">Übersicht</p>
        <h1>Willkommen zurück, {{ displayName }}</h1>
        <p>Deine Sammlungen auf einen Blick.</p>
      </div>
    </section>

    <section v-if="loading" class="status-card" aria-live="polite">
      <i class="pi pi-spin pi-spinner" aria-hidden="true"></i>
      Dashboard wird geladen…
    </section>

    <section v-else-if="loadError" class="status-card status-error" role="alert">
      <i class="pi pi-exclamation-circle" aria-hidden="true"></i>
      <div>
        <strong>Dashboard konnte nicht geladen werden.</strong>
        <button type="button" @click="fetchDashboard">Erneut versuchen</button>
      </div>
    </section>

    <template v-else>
      <section class="summary-grid" aria-label="Sammlungsübersicht">
        <article class="summary-card summary-total">
          <span>Gesamteinträge</span>
          <strong>{{ totalItems }}</strong>
        </article>
        <article v-for="category in categories" :key="category.path" class="summary-card">
          <v-icon :name="category.icon" :style="{ color: category.color }"></v-icon>
          <div>
            <span>{{ category.label }}</span>
            <strong>{{ category.count }}</strong>
          </div>
        </article>
      </section>

      <section>
        <div class="section-heading">
          <div>
            <p class="eyebrow">Sammlungen</p>
            <h2>Schnellzugriff</h2>
          </div>
        </div>
        <div class="category-grid">
          <RouterLink
            v-for="category in categories"
            :key="category.path"
            :to="category.path"
            class="category-card"
          >
            <v-icon :name="category.icon" :style="{ color: category.color }"></v-icon>
            <span>
              <strong>{{ category.label }}</strong>
              <small>{{ category.count }} Einträge</small>
            </span>
            <i class="pi pi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </section>

      <section v-if="recentItems.length">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Neu hinzugefügt</p>
            <h2>Aktuelle Einträge</h2>
          </div>
        </div>
        <div class="item-grid">
          <RouterLink
            v-for="item in recentItems"
            :key="`${item.category}-${item.id}`"
            :to="item.path"
            class="item-card"
          >
            <div class="poster">
              <img v-if="posterUrl(item)" :src="posterUrl(item)" :alt="item.name" />
              <v-icon v-else :name="item.icon" aria-hidden="true"></v-icon>
            </div>
            <span class="item-category">{{ item.category }}</span>
            <strong>{{ item.name }}</strong>
            <span class="creation-date"
              >Hinzugefügt von {{ item.user.username }} am {{ formatDate(item.createdAt) }}</span
            >
          </RouterLink>
        </div>
      </section>

      <section v-if="topRatedItems.length">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Community</p>
            <h2>Bestbewertet</h2>
          </div>
        </div>
        <div class="item-grid">
          <RouterLink
            v-for="item in topRatedItems"
            :key="`${item.category}-${item.id}`"
            :to="item.path"
            class="item-card"
          >
            <div class="poster">
              <img v-if="posterUrl(item)" :src="posterUrl(item)" :alt="item.name" />
              <v-icon v-else :name="item.icon" aria-hidden="true"></v-icon>
            </div>
            <span class="item-category">{{ item.category }}</span>
            <strong>{{ item.name }}</strong>
            <span class="rating"
              ><i class="pi pi-star-fill" aria-hidden="true" style="color: #dfbf13"></i>
              {{ item.ratingValue ?? 0 }}</span
            >
          </RouterLink>
        </div>
      </section>
    </template>
  </main>

  <main v-else class="dashboard">
    <section class="dashboard-hero">
      <div>
        <p class="eyebrow">Übersicht</p>
        <h1>Willkommen {{ displayName }}</h1>
        <p>Logge dich ein oder registriere dich, um die Sammlung zu durchsuchen.</p>
      </div>
    </section>
  </main>
</template>
