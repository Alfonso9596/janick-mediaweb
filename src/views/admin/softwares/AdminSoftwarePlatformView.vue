<script setup lang="ts">
import { Column, ContextMenu, DataTable, InputText, Message, type DataTableRowContextMenuEvent } from 'primevue'
import { createSoftwarePlatform, deleteSoftwarePlatform, editSoftwarePlatform, getPageableSoftwarePlatforms } from '@/api/networks/platforms.network'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import type { Platform } from '@/types/common'

const toast = useToast()
const cm = ref<InstanceType<typeof ContextMenu> | null>(null)

const state = reactive<{
  softwarePlatformList: Platform[]
  totalRecords: number
  totalPages: number
  page: number
  pageSize: number
  sortBy: string
  sortDir: 'asc' | 'desc'
  loading: boolean
  searchName: string
  createDialogVisible: boolean
  editDialogVisible: boolean
  editDialogPlatformId: number
  deleteDialogVisible: boolean
  deleteDialogPlatformName: string
  deleteDialogPlatformId: number
  selectedContextSoftwarePlatform: Platform | null
}>({
  softwarePlatformList: [],
  totalRecords: 0,
  totalPages: 0,
  page: 0,
  pageSize: 10,
  sortBy: 'name',
  sortDir: 'asc',
  loading: false,
  searchName: '',
  createDialogVisible: false,
  editDialogVisible: false,
  editDialogPlatformId: 0,
  deleteDialogVisible: false,
  deleteDialogPlatformName: '',
  deleteDialogPlatformId: 0,
  selectedContextSoftwarePlatform: null
})

const headers = computed(() => [
  {
    key: 'name',
    title: 'Name',
    sortable: true
  }
])

const contextMenuModel = ref([
  {
    label: 'Bearbeiten',
    icon: 'pi pi-pencil',
    command: () => {
      if (state.selectedContextSoftwarePlatform == null) return
      showEditSoftwarePlatformDialog(state.selectedContextSoftwarePlatform)
    }
  },
  {
    label: 'Löschen',
    icon: 'pi pi-trash',
    color: '#c73c3c',
    command: () => {
      if (state.selectedContextSoftwarePlatform == null) return
      showDeleteSoftwarePlatformDialog(state.selectedContextSoftwarePlatform)
    }
  }
])

const onRowContextMenu = (event: DataTableRowContextMenuEvent) => {
  state.selectedContextSoftwarePlatform = event.data
  cm.value?.show(event.originalEvent)
}

const createSoftwarePlatformInitialValues = reactive<{
  name: string
}>({
  name: ''
})

const createSoftwarePlatformFormValues = reactive<{
  name: string
}>({
  name: ''
})

const editSoftwarePlatformFormValues = reactive<{
  name: string
}>({
  name: ''
})

const onCreateSoftwarePlatformFormSubmit = async (e: { valid: boolean }) => {
  if (e.valid) {
    const createSoftwarePlatformResponse = await createSoftwarePlatform(createSoftwarePlatformFormValues)

    if (!createSoftwarePlatformResponse) {
      toast.add({
        severity: 'error',
        summary: 'Plattform "' + createSoftwarePlatformFormValues.name + '" existiert bereits',
        life: 5000
      })
      return
    }
    toast.add({
      severity: 'success',
      summary: 'Plattform "' + createSoftwarePlatformFormValues.name + '" erfolgreich erstellt',
      life: 3000
    })
    state.createDialogVisible = false
  }
  fetchSoftwarePlatforms()
}

const onEditSoftwarePlatformFormSubmit = async () => {
  const editSoftwarePlatformResponse = await editSoftwarePlatform(state.editDialogPlatformId, editSoftwarePlatformFormValues)

  if (editSoftwarePlatformResponse === false) {
    toast.add({
      severity: 'error',
      summary: 'Fehler beim Bearbeiten der Plattform "' + editSoftwarePlatformFormValues.name + '"',
      life: 5000
    })
  } else {
    toast.add({
      severity: 'success',
      summary: 'Plattform "' + editSoftwarePlatformFormValues.name + '" erfolgreich bearbeitet',
      life: 3000
    })
  }
  state.editDialogVisible = false
  fetchSoftwarePlatforms()
}

const onDeleteSoftwarePlatformFormSubmit = async () => {
  const deleteSoftwarePlatformResponse = await deleteSoftwarePlatform(state.deleteDialogPlatformId)

  if (deleteSoftwarePlatformResponse === false) {
    toast.add({
      severity: 'error',
      summary: 'Fehler beim Löschen der Plattform "' + state.deleteDialogPlatformName + '"',
      life: 5000
    })
  } else {
    toast.add({
      severity: 'success',
      summary: 'Plattform "' + state.deleteDialogPlatformName + '" erfolgreich gelöscht',
      life: 3000
    })
  }
  state.deleteDialogVisible = false
  fetchSoftwarePlatforms()
}

const clearCreateDialogForm = () => {
  createSoftwarePlatformFormValues.name = ''
}

const showEditSoftwarePlatformDialog = (platform: Platform) => {
  state.editDialogPlatformId = platform.id
  editSoftwarePlatformFormValues.name = platform.name
  state.editDialogVisible = true
}

const clearEditDialogForm = () => {
  state.editDialogVisible = false

  editSoftwarePlatformFormValues.name = ''
}

const showDeleteSoftwarePlatformDialog = (platform: Platform) => {
  state.deleteDialogPlatformName = platform.name
  state.deleteDialogPlatformId = platform.id
  state.deleteDialogVisible = true
}

watch(
  () => [
    state.page,
    state.pageSize,
    state.sortBy,
    state.sortDir,
    state.searchName
  ],
  () => {
    fetchSoftwarePlatforms()
  }
)

const fetchSoftwarePlatforms = async () => {
  state.loading = true

  const params = {
    pageSize: String(state.pageSize),
    page: String(state.page),
    sortBy: state.sortBy,
    sortDir: state.sortDir,
    name: state.searchName ? state.searchName : ''
  }

  const response = await getPageableSoftwarePlatforms(params)
  state.softwarePlatformList = response.content
  state.totalRecords = response.totalElements
  state.totalPages = response.totalPages

  state.loading = false
}
onMounted(() => {
  fetchSoftwarePlatforms()
})
</script>

<template>
  <div class="card">
    <div class="font-semibold text-xl mb-4">Plattformübersicht (Software)</div>
    <ContextMenu ref="cm" :model="contextMenuModel" @hide="state.selectedContextSoftwarePlatform = null">
      <template #item="{ item, props }">
        <a class="flex items-center" v-bind="props.action" :style="{ 'background-color': item.color, 'border-radius': '2px' }">
          <span :class="item.icon" />
          <span class="ml-2">{{ item.label }}</span>
        </a>
      </template>
    </ContextMenu>
    <DataTable
      lazy
      :value="state.softwarePlatformList"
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
      :contextMenuSelection="state.selectedContextSoftwarePlatform"
      @rowContextmenu="onRowContextMenu"
      @page="state.page = $event.page"
      @update:rows="state.pageSize = $event"
      @update:sortFields="state.sortBy = $event"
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
          <IconField class="ml-2">
            <InputIcon>
              <i class="pi pi-search" />
            </InputIcon>
            <InputText v-model="state.searchName" placeholder="Suche..." />
            <InputIcon class="pi pi-times cursor-pointer" @click="state.searchName = ''" />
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
          <span>{{ data[header.key] }}</span>
        </template>
      </Column>
    </DataTable>

    <!-- CREATE SOFTWARE PLATFORM FORM DIALOG -->
    <Dialog
      @afterHide="clearCreateDialogForm"
      v-model:visible="state.createDialogVisible"
      modal
      header="Plattform erstellen"
      :style="{ width: '32rem' }"
    >
      <Form
        v-slot="$createForm"
        :initialValues="createSoftwarePlatformInitialValues"
        @submit="onCreateSoftwarePlatformFormSubmit"
        class="formgrid grid"
      >
        <div class="field col-12">
          <IftaLabel>
            <InputText
              v-model="createSoftwarePlatformFormValues.name"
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
        <div class="field col-6">
          <Button type="submit" severity="success" label="Bestätigen" />
        </div>
      </Form>
    </Dialog>

    <!-- EDIT SOFTWARE PLATFORM FORM DIALOG -->
    <Dialog
      @afterHide="clearEditDialogForm"
      v-model:visible="state.editDialogVisible"
      modal
      header="Plattform bearbeiten"
      :style="{ width: '32rem' }"
    >
      <Form
        v-slot="$editForm"
        @submit="onEditSoftwarePlatformFormSubmit"
        class="formgrid grid"
      >
        <div class="field col-12">
          <IftaLabel>
            <InputText
              v-model="editSoftwarePlatformFormValues.name"
              name="name"
              placeholder="Name"
              autocomplete="off"
              autofocus
              fluid
            />
            <label for="name">Name</label>
          </IftaLabel>
          <Message
            v-if="$editForm.name?.invalid"
            severity="error"
            size="small"
            variant="simple"
            >{{ $editForm.name.error?.message }}</Message
          >
        </div>
        <div class="field col-6">
          <Button type="submit" severity="success" label="Bestätigen" />
        </div>
      </Form>
    </Dialog>

    <!-- DELETE SOFTWARE PLATFORM FORM DIALOG -->
    <Dialog
      v-model:visible="state.deleteDialogVisible"
      modal
      header="Plattform löschen"
      :closable="false"
      :style="{ width: '32rem' }"
    >
      <div class="flex flex-col gap-4">
        <p>Möchten Sie die Plattform "{{ state.deleteDialogPlatformName }}" wirklich löschen?</p>
        <div class="flex justify-start gap-2">
          <Button
            label="Abbrechen"
            severity="secondary"
            @click="state.deleteDialogVisible = false"
          />
          <Button
            label="Löschen"
            severity="danger"
            @click="onDeleteSoftwarePlatformFormSubmit"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>
