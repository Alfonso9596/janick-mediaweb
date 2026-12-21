<script setup lang="ts">
import MovieWidget from '@/layout/admin/panel/MovieWidget.vue'
import SeriesWidget from '@/layout/admin/panel/SeriesWidget.vue'
import GameWidget from '@/layout/admin/panel/GameWidget.vue'
import MusicWidget from '@/layout/admin/panel/MusicWidget.vue'
import RecipeWidget from '@/layout/admin/panel/RecipeWidget.vue'
import SoftwareWidget from '@/layout/admin/panel/SoftwareWidget.vue'
</script>

<template>
  <div class="grid grid-cols-12 gap-8 m-0">
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
      <MovieWidget />
      <SeriesWidget />
    </div>
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
      <GameWidget />
      <MusicWidget />
    </div>
    <div class="col-span-12 lg:col-span-6 xl:col-span-3">
      <RecipeWidget />
      <SoftwareWidget />
    </div>
  </div>
</template>
