<script setup lang="ts">
import { getSoftwareById, getSoftwareFiles, addRating } from '@/api/networks/softwares.network'
import { onBeforeMount, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import RatingOverview from '@/components/RatingOverview.vue'
import TreeStructure from '@/components/TreeStructure.vue'
import { Chip, useToast } from 'primevue'
import { ArrowLeft } from '@primeicons/vue'
import type { FileItem, MediaType, Software } from '@/types/common'
import router from '@/router'
import CommentSection from '@/components/comments/CommentSection.vue'

const apiUrl = import.meta.env.VITE_API_URL
const currentRoute = useRoute()
const toast = useToast()

const state = reactive<{
  software: Software
  files: FileItem[]
  loading: boolean
}>({
  software: {
    id: 0,
    name: '',
    year: 0,
    posterFilepath: undefined,
    description: '',
    genres: [],
    ratingAmount: 0,
    ratingValue: 0
  },
  files: [],
  loading: false
})

const mediaType = ref<MediaType>('SOFTWARE')

const fetchSoftwareById = async () => {
  state.loading = true
  const response = (await getSoftwareById(String(currentRoute.params.id))) || {}
  state.software = response
  state.loading = false
}

const fetchSoftwareFiles = async () => {
  state.loading = false
  const response = await getSoftwareFiles(String(currentRoute.params.id))
  state.files = response || []
  state.loading = false
}

const setRating = async (rating: number) => {
  try {
    await addRating(Number(state.software.id), rating)
    toast.add({
      severity: 'success',
      summary: 'Bewertung hinzugefügt',
      detail: `Deine Bewertung von ${rating} wurde hinzugefügt.`,
      life: 3000
    })
    fetchSoftwareById()
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Bewertung konnte nicht hinzugefügt werden. Bitte versuche es später erneut.',
      life: 5000
    })
  }
}

const fileUpload = () => {
  fetchSoftwareFiles()
}

onBeforeMount(() => {
  fetchSoftwareById()
  fetchSoftwareFiles()
})
</script>

<template>
  <div class="card">
    <div class="grid grid-cols-4 gap-2" style="display: grid">
      <div class="col-span-4" style="font-size: 1.5rem">
        <Button
          @click="router.go(-1)"
          iconOnly
          rounded
          aria-label="Zurück"
          class="mr-2"
        >
          <ArrowLeft />
        </Button>
        {{ state.software.name }} ({{ state.software.year }})
      </div>
      <div class="col-span-4">
        <RatingOverview @update:modelValue="setRating" :item="state.software" />
      </div>
      <div class="col-span-1">
        <img
          v-if="state.software.posterFilepath !== undefined"
          :src="`${apiUrl}/api/file?filename=${state.software.posterFilepath}`"
          :alt="state.software.name"
          style="box-shadow: 10px 10px 20px #000000; height: 30rem"
        />
      </div>
      <div class="col-span-3 grid grid-cols-3 grid-rows-4 gap-2 mt-0 ml-3" style="display: grid">
        <div class="col-span-2">
          <span class="mt-2" style="display: block">{{ state.software.description }}</span>
        </div>
        <div class="col-span-2">
          <Chip class="mr-2" v-for="genre in state.software.genres" :key="genre" :label="genre" />
        </div>
        <div class="col-span-2">
          <span class="mr-2">Plattformen:</span>
          <Chip class="mr-2" v-for="platform in state.software.platforms" :key="platform" :label="platform" />
        </div>
      </div>
      <TreeStructure
        @file-upload="fileUpload"
        :files="state.files"
        :loading="state.loading"
        :mediaId="state.software.id"
        :mediaType="mediaType"
      />
      <CommentSection
        :mediaId="state.software.id"
        :mediaType="mediaType"
      />
    </div>
  </div>
</template>
