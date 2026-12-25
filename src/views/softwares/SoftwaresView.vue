<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  getPageableSoftwares,
  createNewSoftware,
  editSoftware,
  deleteSoftware,
} from '@/api/networks/softwares.network'
import { uploadNewPoster } from '@/api/networks/files.network'
import { useSoftwareStore } from '@/stores/softwares.store'
import {
  Column,
  ContextMenu,
  DataTable,
  FileUpload,
  type DataTableRowClickEvent,
  type DataTableRowContextMenuEvent,
  type FileUploadSelectEvent,
} from 'primevue'
import { useRoute } from 'vue-router'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { z } from 'zod'
import { useToast } from 'primevue'
import router from '@/router'
import type { Software, Genre, Platform } from '@/types/common'
import { useAuthStore } from '@/stores/auth.store'
import { getAllSoftwareGenres } from '@/api/networks/genres.network'
import { getAllSoftwarePlatforms } from '@/api/networks/platforms.network'
import { Times } from '@primeicons/vue'
import MultiSelect from '@/components/MultiSelect.vue'

const apiUrl = import.meta.env.VITE_API_URL
const softwareStore = useSoftwareStore()
const authStore = useAuthStore()
const currentRoute = useRoute()
const toast = useToast()
const cm = ref<InstanceType<typeof ContextMenu> | null>(null)

const state = reactive<{
  softwareList: Software[]
  page: number
  pageSize: number
  sortBy: string
  sortDir: string
  totalRecords: number
  totalPages: number | undefined
  loading: boolean
  searchName: string
  searchGenre: string
  searchPlatform: string
  createDialogVisible: boolean
  genreListLoading: boolean
  genreList: Genre[]
  platformListLoading: boolean
  platformList: Platform[]
  editDialogVisible: boolean
  editDialogSoftwareId: number
  deleteDialogVisible: boolean
  deleteDialogSoftwareName: string
  deleteDialogSoftwareId: number
  selectedContextSoftware: Software | null
}>({
  softwareList: [],
  page: softwareStore.softwaresPage,
  pageSize: softwareStore.softwaresPageSize,
  sortBy: softwareStore.softwaresSortBy,
  sortDir: softwareStore.softwaresSortDir,
  totalRecords: 0,
  totalPages: undefined,
  loading: false,
  searchName: '',
  searchGenre: '',
  searchPlatform: '',
  createDialogVisible: false,
  genreListLoading: false,
  genreList: [],
  platformListLoading: false,
  platformList: [],
  editDialogVisible: false,
  editDialogSoftwareId: 0,
  deleteDialogVisible: false,
  deleteDialogSoftwareName: '',
  deleteDialogSoftwareId: 0,
  selectedContextSoftware: null,
})

const defaultFormValues = reactive<{
  name: string
  description: string
  year: number
  genres: string[]
  platforms: string[]
}>({
  name: '',
  description: '',
  year: 2026,
  genres: [],
  platforms: [],
})

const createFormValues = reactive<{
  name: string
  description: string
  year: number
  genres: string[]
  platforms: string[]
  posterFile: File | null
}>({
  name: '',
  description: '',
  year: 2026,
  genres: [],
  platforms: [],
  posterFile: null,
})

const editFormValues = reactive<{
  name: string
  description: string
  year: number
  genres: string[]
  platforms: string[]
}>({
  name: '',
  description: '',
  year: 2026,
  genres: [],
  platforms: [],
})

watch(
  () => state.pageSize,
  () => {
    fetchSoftwares()
    softwareStore.setSoftwaresPageSize(state.pageSize)
  },
)

watch(
  () => state.page,
  () => {
    fetchSoftwares()
    softwareStore.setSoftwaresPage(state.page)
  },
)

watch(
  () => state.sortBy,
  () => {
    fetchSoftwares()
    softwareStore.setSoftwaresSortBy(state.sortBy)
  },
)

watch(
  () => state.sortDir,
  () => {
    fetchSoftwares()
    softwareStore.setSoftwaresSortDir(state.sortDir)
  },
)

watch(
  () => currentRoute.query,
  () => {
    fetchSoftwares()
  },
)

watch(
  () => state.searchName,
  () => {
    fetchSoftwares()
  },
)

watch(
  () => state.searchGenre,
  () => {
    fetchSoftwares()
  },
)

watch(
  () => state.searchPlatform,
  () => {
    fetchSoftwares()
  },
)

const headers = computed(() => [
  {
    key: 'posterFilepath',
    title: '',
    image: true,
  },
  {
    key: 'name',
    title: 'Name',
    sortable: true,
  },
  {
    key: 'description',
    title: 'Beschreibung',
  },
  {
    key: 'year',
    title: 'Erscheinungsjahr',
    sortable: true,
  },
  {
    key: 'ratingValue',
    title: 'Bewertung',
    rating: true,
    sortable: true,
  },
])

const contextMenuModel = ref([
  {
    label: 'Bearbeiten',
    icon: 'pi pi-pencil',
    disabled: () => {
      return (
        authStore.decodedToken?.sub !== state.selectedContextSoftware?.user?.username &&
        !authStore.isUserAdmin()
      )
    },
    command: () => {
      if (state.selectedContextSoftware == null) return
      showEditDialog(state.selectedContextSoftware)
    },
  },
  {
    separator: true,
  },
  {
    label: 'Löschen',
    icon: 'pi pi-trash',
    color: '#c73c3c',
    disabled: () => {
      return (
        authStore.decodedToken?.sub !== state.selectedContextSoftware?.user?.username &&
        !authStore.isUserAdmin()
      )
    },
    command: () => {
      if (state.selectedContextSoftware == null) return
      showDeleteDialog(state.selectedContextSoftware)
    },
  },
])

const onRowContextMenu = (event: DataTableRowContextMenuEvent) => {
  state.selectedContextSoftware = event.data
  cm.value?.show(event.originalEvent)
}

const onRowClick = async (event: DataTableRowClickEvent) => {
  await goToSoftwarePage(event.data.id)
}

const fetchSoftwares = async () => {
  state.loading = true

  const params = {
    pageSize: String(state.pageSize),
    page: String(state.page),
    sortBy: state.sortBy,
    sortDir: state.sortDir,
    ...currentRoute.query,
    name: state.searchName ? state.searchName : '',
    genre: state.searchGenre ? state.searchGenre : '',
    platform: state.searchPlatform ? state.searchPlatform : '',
  }

  const response = await getPageableSoftwares(params)
  state.softwareList = response.content
  state.totalRecords = response.totalElements
  state.totalPages = response.totalPages

  state.loading = false
}

const fetchGenreList = async () => {
  state.genreListLoading = true
  const response = await getAllSoftwareGenres()
  state.genreList = response
  state.genreListLoading = false
}

const fetchPlatformList = async () => {
  state.platformListLoading = true
  const response = await getAllSoftwarePlatforms()
  state.platformList = response
  state.platformListLoading = false
}

const capDescription = (value: string) => {
  return value ? value.substring(0, 100) + '...' : ''
}

const goToSoftwarePage = async (id: number) => {
  await router.push('/softwares/' + id)
}

const resolver = ref(
  zodResolver(
    z.object({
      name: z.string().min(1, { message: 'Der Name wird benötigt.' }),
      year: z.union([
        z.number().lt(new Date().getFullYear() + 1, {
          message: 'Software aus der Zukunft wird nicht akzeptiert.',
        }),
        z.literal(null),
      ]),
    }),
  ),
)

const onCreateFormSubmit = async (e: { valid: boolean }) => {
  if (e.valid) {
    if (createFormValues.posterFile !== null) {
      const posterResponse = await uploadNewPoster(
        createFormValues.posterFile,
        'SOFTWARE',
        createFormValues.name,
        '',
        String(createFormValues.year),
      )

      if (!posterResponse) {
        toast.add({
          severity: 'error',
          summary:
            'Ein Poster für "' + createFormValues.name + '" konnte nicht hochgeladen werden.',
          life: 5000,
        })
        return
      }
    }

    const softwareResponse = await createNewSoftware(createFormValues)

    if (!softwareResponse) {
      if (createFormValues.posterFile) {
        toast.add({
          severity: 'error',
          summary: 'Das Bild wurde hochgeladen, aber die Software wurde nicht gespeichert',
          life: 5000,
        })
        return
      } else {
        toast.add({
          severity: 'error',
          summary: 'Die Software "' + createFormValues.name + '" existiert bereits',
          life: 5000,
        })
        return
      }
    }
    toast.add({
      severity: 'success',
      summary: 'Die Software "' + createFormValues.name + '" wurde gespeichert',
      life: 3000,
    })
    state.createDialogVisible = false
    fetchSoftwares()
    fetchGenreList()
  }
}

const onEditFormSubmit = async () => {
  const response = await editSoftware(state.editDialogSoftwareId, editFormValues)

  if (response === false) {
    toast.add({
      severity: 'error',
      summary: 'Fehler beim Bearbeiten der Software "' + editFormValues.name + '"',
      life: 5000,
    })
  } else {
    toast.add({
      severity: 'success',
      summary: 'Software "' + editFormValues.name + '" erfolgreich bearbeitet',
      life: 3000,
    })
  }

  state.editDialogVisible = false
  fetchSoftwares()
}

const onDeleteFormSubmit = async () => {
  const response = await deleteSoftware(state.deleteDialogSoftwareId)

  if (response === false) {
    toast.add({
      severity: 'error',
      summary: 'Fehler beim Löschen der Software "' + state.deleteDialogSoftwareName + '"',
      life: 5000,
    })
  } else {
    toast.add({
      severity: 'success',
      summary: 'Software "' + state.deleteDialogSoftwareName + '" erfolgreich gelöscht',
      life: 3000,
    })
  }
  state.deleteDialogVisible = false
  fetchSoftwares()
}

const clearCreateDialogForm = () => {
  createFormValues.name = defaultFormValues.name
  createFormValues.description = defaultFormValues.description
  createFormValues.year = defaultFormValues.year
  createFormValues.genres = defaultFormValues.genres
  createFormValues.platforms = defaultFormValues.platforms
  createFormValues.posterFile = null
}

const showEditDialog = (software: Software) => {
  state.editDialogSoftwareId = Number.parseInt(String(software.id), 10)
  editFormValues.name = software.name
  editFormValues.description = software.description ?? ''
  editFormValues.year = software.year
  editFormValues.genres = software.genres ?? []
  editFormValues.platforms = software.platforms ?? []
  state.editDialogVisible = true
}

const clearEditDialogForm = () => {
  state.editDialogVisible = false

  editFormValues.name = ''
  editFormValues.description = ''
  editFormValues.year = 0
  editFormValues.genres = []
  editFormValues.platforms = []
}

const showDeleteDialog = async (software: Software) => {
  state.deleteDialogSoftwareName = software.name
  state.deleteDialogSoftwareId = software.id
  state.deleteDialogVisible = true
}

function onPosterSelect(event: FileUploadSelectEvent) {
  createFormValues.posterFile = event.files[0]
}

function onPosterRemove() {
  createFormValues.posterFile = null
}

onMounted(() => {
  fetchGenreList()
  fetchPlatformList()
  fetchSoftwares()
})
</script>

<template>
  <div class="card">
    <div class="font-semibold text-xl mb-4">Software</div>
    <ContextMenu ref="cm" :model="contextMenuModel" @hide="state.selectedContextSoftware = null">
      <template #item="{ item, props }">
        <a
          class="flex items-center"
          v-bind="props.action"
          :style="{ 'background-color': item.color, 'border-radius': '2px' }"
        >
          <span :class="item.icon" />
          <span class="ml-2">{{ item.label }}</span>
        </a>
      </template>
    </ContextMenu>
    <DataTable
      lazy
      :value="state.softwareList"
      :paginator="true"
      :rows="state.pageSize"
      :rowsPerPageOptions="[10, 20, 50]"
      :totalRecords="state.totalRecords"
      :pageCount="state.totalPages"
      dataKey="id"
      :rowHover="true"
      :loading="state.loading"
      :first="state.page * state.pageSize"
      :sortField="state.sortBy"
      :sortOrder="state.sortDir === 'asc' ? 1 : -1"
      contextMenu
      selectionMode="single"
      :contextMenuSelection="state.selectedContextSoftware"
      @rowContextmenu="onRowContextMenu"
      @rowClick="onRowClick"
      @page="state.page = $event.page"
      @update:rows="state.pageSize = $event"
      @update:sortField="state.sortBy = $event"
      @update:sortOrder="state.sortDir = ($event ?? 1) > 0 ? 'asc' : 'desc'"
    >
      <template #header>
        <div class="flex justify-end">
          <Button
            @click="state.createDialogVisible = true"
            type="button"
            label="Neu"
            icon="pi pi-plus"
          />
          <Select
            v-model="state.searchGenre"
            :options="state.genreList"
            filter
            optionLabel="name"
            optionValue="name"
            placeholder="Filtern nach Genre"
            :showClear="state.searchGenre !== ''"
            class="md:w-56 ml-2"
            :loading="state.genreListLoading"
            :disabled="state.genreListLoading"
            aria-label="Filtern nach Genre"
          />
          <Select
            v-model="state.searchPlatform"
            :options="state.platformList"
            filter
            optionLabel="name"
            optionValue="name"
            placeholder="Filtern nach Plattform"
            :showClear="state.searchPlatform !== ''"
            class="md:w-56 ml-2"
            :loading="state.platformListLoading"
            :disabled="state.platformListLoading"
            aria-label="Filtern nach Plattform"
          />
          <IconField class="ml-2">
            <InputIcon>
              <i class="pi pi-search" />
            </InputIcon>
            <InputText v-model="state.searchName" placeholder="Suche..." />
            <InputIcon
              v-if="state.searchName"
              class="cursor-pointer"
              @click="state.searchName = ''"
            >
              <Times />
            </InputIcon>
          </IconField>
        </div>
      </template>
      <Column
        v-for="header of headers"
        :key="header.key"
        :field="header.key"
        :header="header.title"
        :sortable="header.sortable"
        :showFilterMenu="false"
      >
        <template #body="{ data }">
          <img
            v-if="header.image"
            :src="`${apiUrl}/api/file?filename=${data[header.key]}`"
            :alt="`${header.title || 'item'}.jpg`"
            style="width: 50px"
          />
          <span v-else-if="data[header.key].length > 100" v-tooltip.top="data[header.key]">
            {{ capDescription(data[header.key]) }}
          </span>
          <span v-else-if="header.rating">
            <b>{{ data[header.key] }}</b>
            <i class="pi pi-star-fill ml-2" style="color: #dfbf13" />
          </span>
          <span v-else>{{ data[header.key] }}</span>
        </template>
      </Column>
    </DataTable>

    <!-- CREATE SOFTWARE FORM DIALOG -->
    <Dialog
      @afterHide="clearCreateDialogForm"
      v-model:visible="state.createDialogVisible"
      modal
      header="Neue Software einfügen"
      :style="{ width: '32rem' }"
    >
      <Form
        v-slot="$createForm"
        :resolver="resolver"
        :initialValues="defaultFormValues"
        @submit="onCreateFormSubmit"
        class="formgrid grid"
      >
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <InputText
              v-model="createFormValues.name"
              name="name"
              placeholder="Name"
              autocomplete="off"
              autofocus
              fluid
            />
            <label for="name">Name</label>
          </IftaLabel>
          <Message
            v-if="$createForm.name?.invalid"
            severity="error"
            size="small"
            variant="simple"
            >{{ $createForm.name.error?.message }}</Message
          >
        </div>
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <InputNumber
              v-model="createFormValues.year"
              name="year"
              placeholder="Erscheinungsjahr"
              :useGrouping="false"
              fluid
            />
            <label for="year">Erscheinungsjahr</label>
          </IftaLabel>
          <Message
            v-if="$createForm.year?.invalid"
            severity="error"
            size="small"
            variant="simple"
            >{{ $createForm.year.error?.message }}</Message
          >
        </div>
        <div class="field col-12">
          <IftaLabel>
            <Textarea
              v-model="createFormValues.description"
              aria-label="Beschreibung"
              placeholder="Beschreibung"
              name="description"
              fluid
              rows="5"
              style="resize: none"
            />
            <label for="description">Beschreibung</label>
          </IftaLabel>
        </div>
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <MultiSelect
              :options="state.genreList"
              optionLabel="name"
              optionValue="name"
              placeholder="Genre auswählen"
              name="genres"
              @update:modelValue="(e) => (createFormValues.genres = e)"
              :loading="state.genreListLoading"
              :disabled="state.genreListLoading"
            />
            <label for="genres">Genres</label>
          </IftaLabel>
        </div>
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <MultiSelect
              :items="state.platformList"
              optionLabel="name"
              optionValue="name"
              placeholder="Plattform auswählen"
              name="platforms"
              @update:modelValue="(e) => (createFormValues.platforms = e)"
              :loading="state.platformListLoading"
              :disabled="state.platformListLoading"
            />
            <label for="platforms">Plattformen</label>
          </IftaLabel>
        </div>
        <div class="field col-12">
          <FileUpload
            @select="onPosterSelect"
            @clear="onPosterRemove"
            customUpload
            name="posterFilepath"
            accept="image/*"
            :fileLimit="1"
          >
            <template #header="{ chooseCallback, clearCallback, files }">
              <div class="flex flex-wrap justify-between items-center flex-1 gap-4">
                <div class="flex gap-2">
                  <Button
                    @click="chooseCallback()"
                    icon="pi pi-cloud-upload"
                    rounded
                    variant="outlined"
                    severity="success"
                    :disabled="files.length > 0"
                  />
                  <Button
                    @click="clearCallback()"
                    icon="pi pi-times"
                    rounded
                    variant="outlined"
                    severity="danger"
                    :disabled="!files || files.length === 0"
                  />
                </div>
              </div>
            </template>
            <template #content="{ files }">
              <div class="flex flex-row gap-8">
                <div v-if="files.length > 0">
                  <div class="flex flex-wrap gap-4">
                    <div>
                      <img
                        role="presentation"
                        :alt="files[0]?.name"
                        :src="(files[0] as any)?.objectURL"
                        width="80"
                        height="40"
                      />
                    </div>
                    <span
                      class="font-semibold text-ellipsis max-w-60 whitespace-nowrap overflow-hidden"
                      >{{ files[0]?.name }}</span
                    >
                  </div>
                </div>
              </div>
            </template>
            <template #empty>
              <div class="flex items-center justify-center flex-col">
                <i
                  class="pi pi-cloud-upload border-2! rounded-full! p-4! text-4xl! text-muted-color!"
                />
                <p class="mt-6 mb-0">Bilddatei hierhin verschieben</p>
              </div>
            </template>
          </FileUpload>
        </div>
        <div class="field col-6">
          <Button type="submit" severity="success" label="Bestätigen" />
        </div>
      </Form>
    </Dialog>

    <!-- EDIT SOFTWARE FORM DIALOG -->
    <Dialog
      @afterHide="clearEditDialogForm"
      v-model:visible="state.editDialogVisible"
      modal
      header="Software bearbeiten"
      :style="{ width: '32rem' }"
    >
      <Form
        v-slot="$editForm"
        :resolver="resolver"
        @submit="onEditFormSubmit"
        class="formgrid grid"
      >
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <InputText
              v-model="editFormValues.name"
              name="name"
              placeholder="Name"
              autocomplete="off"
              autofocus
              fluid
            />
            <label for="name">Name</label>
          </IftaLabel>
          <Message v-if="$editForm.name?.invalid" severity="error" size="small" variant="simple">{{
            $editForm.name.error?.message
          }}</Message>
        </div>
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <InputNumber
              v-model="editFormValues.year"
              name="year"
              placeholder="Erscheinungsjahr"
              :useGrouping="false"
              fluid
            />
            <label for="year">Erscheinungsjahr</label>
          </IftaLabel>
          <Message v-if="$editForm.year?.invalid" severity="error" size="small" variant="simple">{{
            $editForm.year.error?.message
          }}</Message>
        </div>
        <div class="field col-12">
          <IftaLabel>
            <Textarea
              v-model="editFormValues.description"
              aria-label="Beschreibung"
              placeholder="Beschreibung"
              name="description"
              fluid
              rows="5"
              style="resize: none"
            />
            <label for="description">Beschreibung</label>
          </IftaLabel>
        </div>
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <MultiSelect
              :initialValue="editFormValues.genres"
              :items="state.genreList"
              optionLabel="name"
              optionValue="name"
              placeholder="Genre auswählen"
              name="genres"
              @update:modelValue="(e) => (editFormValues.genres = e)"
              :loading="state.genreListLoading"
              :disabled="state.genreListLoading"
            />
            <label for="genres">Genres</label>
          </IftaLabel>
        </div>
        <div class="field col-12 md:col-6">
          <IftaLabel>
            <MultiSelect
              :initialValue="editFormValues.platforms"
              :items="state.platformList"
              optionLabel="name"
              optionValue="name"
              placeholder="Plattform auswählen"
              name="platforms"
              @update:modelValue="(e) => (editFormValues.platforms = e)"
              :loading="state.platformListLoading"
              :disabled="state.platformListLoading"
            />
            <label for="platforms">Plattformen</label>
          </IftaLabel>
        </div>
        <div class="field col-6">
          <Button type="submit" severity="success" label="Bestätigen" />
        </div>
      </Form>
    </Dialog>

    <!-- DELETE SOFTWARE FORM DIALOG -->
    <Dialog
      v-model:visible="state.deleteDialogVisible"
      modal
      header="Software löschen"
      :closable="false"
      :style="{ width: '32rem' }"
    >
      <div class="flex flex-col gap-4">
        <p>Möchten Sie die Software "{{ state.deleteDialogSoftwareName }}" wirklich löschen?</p>
        <div class="flex justify-start gap-2">
          <Button
            label="Abbrechen"
            severity="secondary"
            @click="state.deleteDialogVisible = false"
          />
          <Button label="Löschen" severity="danger" @click="onDeleteFormSubmit" />
        </div>
      </div>
    </Dialog>
  </div>
</template>
