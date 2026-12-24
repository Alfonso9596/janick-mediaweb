<script setup lang="ts">
import { getAllSoftwares } from '@/api/networks/admin.network'
import { onMounted, reactive, ref, watch } from 'vue'
import type { Software } from '@/types/common'
import router from '@/router'

const state = reactive<{
  softwareList: Software[]
  totalRecords: number
  loading: boolean
}>({
  softwareList: [],
  totalRecords: 0,
  loading: false,
})

const softwareAmount = ref(0)

const fetchSoftwares = async () => {
  state.loading = true

  const response = await getAllSoftwares()
  state.softwareList = response.content
  state.totalRecords = response.totalElements

  state.loading = false
}

const updateSoftwareCount = () => {
  if (softwareAmount.value === state.totalRecords) return
  if (softwareAmount.value < state.totalRecords) softwareAmount.value++
  if (softwareAmount.value > state.totalRecords) softwareAmount.value--
}

onMounted(async () => {
  await fetchSoftwares()
})

watch(
  () => state.totalRecords,
  () => {
    updateSoftwareCount()
  },
)
</script>

<template>
  <div class="card cursor-pointer" @click="router.push('/softwares')">
    <div class="flex justify-between mb-4">
      <div>
        <span class="block text-muted-color font-medium mb-4">Software</span>
        <div class="font-medium text-xl">
          {{ softwareAmount }}
        </div>
      </div>
    </div>
  </div>
</template>
