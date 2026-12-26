<script setup lang="ts">
import { computed, ref } from 'vue'
import { Avatar, Card, Select, Skeleton } from 'primevue'
import { useRouter } from 'vue-router'
import { formatDate } from '@/helpers/format.helper'
import type { MediaType, RecentComment } from '@/types/common'

const props = defineProps<{
  loading: boolean
  comments: (RecentComment & { mediaName?: string })[]
  mediaNames: Record<string, string>
}>()
const emit = defineEmits<{ 'update:limit': [value: number] }>()

const router = useRouter()
const apiUrl = import.meta.env.VITE_API_URL
const limit = ref(10)
const limitOptions = [
  { label: '10 Einträge', value: 10 },
  { label: '20 Einträge', value: 20 },
  { label: '50 Einträge', value: 50 },
]
const routes: Record<MediaType, string> = {
  MOVIE: '/movies',
  SERIES: '/series',
  GAME: '/games',
  MUSIC: '/music',
  RECIPE: '/recipes',
  SOFTWARE: '/softwares',
}
const displayed = computed(() => props.comments.slice(0, limit.value))

const onLimitChange = (value: number) => {
  emit('update:limit', value)
}
</script>

<template>
  <Card class="recent-comments">
    <template #title>
      <div class="header">
        <div>
          <h2>Neueste Kommentare</h2>
          <p>Aktuelle Beiträge aus der Community</p>
        </div>
        <Select
          v-model="limit"
          :options="limitOptions"
          optionLabel="label"
          optionValue="value"
          aria-label="Anzahl Kommentare"
          @change="onLimitChange($event.value)"
        />
      </div>
    </template>
    <template #content>
      <div v-if="loading" class="loading">
        <Skeleton v-for="index in 3" :key="index" height="3.5rem" />
      </div>
      <div v-else-if="displayed.length === 0" class="empty">Keine Kommentare verfügbar.</div>
      <div v-else class="comments-list">
        <article
          v-for="comment in displayed"
          :key="comment.id"
          class="comment-row"
          role="link"
          tabindex="0"
          @click="router.push(`${routes[comment.mediaType]}/${comment.mediaId}`)"
          @keydown.enter="router.push(`${routes[comment.mediaType]}/${comment.mediaId}`)"
        >
          <Avatar
            v-if="comment.profilePicturePath"
            :image="`${apiUrl}/api/file?filename=${encodeURIComponent(comment.profilePicturePath)}`"
            shape="circle"
          />
          <Avatar v-else :label="comment.username.charAt(0).toUpperCase() || '?'" shape="circle" />
          <div class="comment-main">
            <div class="meta">
              <strong>{{ comment.username || 'Unbekannter Benutzer' }}</strong
              ><span>{{ formatDate(comment.createdAt) }}</span>
            </div>
            <span class="media-name">{{
              comment.mediaName ||
              mediaNames[`${comment.mediaType}:${comment.mediaId}`] ||
              'Medium unbekannt'
            }}</span>
            <p>{{ comment.content }}</p>
          </div>
        </article>
      </div>
    </template>
  </Card>
</template>
