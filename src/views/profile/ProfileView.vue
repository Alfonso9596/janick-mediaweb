<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/auth.store'
import { changeProfilePicture } from '@/api/networks/authentication.network'

const apiUrl = import.meta.env.VITE_API_URL
const authStore = useAuthStore()
const toast = useToast()
const saving = ref(false)
const changingPicture = ref(false)
const pictureInput = ref<HTMLInputElement | null>(null)
const picturePreview = ref<string>()

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmation: '',
})

const username = computed(() => {
  const subject = authStore.decodedToken?.sub
  return typeof subject === 'string' ? subject : 'Unbekannt'
})

const roles = computed(() => authStore.roles ?? [])

const profilePictureUrl = computed(() => {
  if (picturePreview.value) {
    return picturePreview.value
  }

  const path = authStore.profilePicturePath
  if (!path) {
    return undefined
  }
  if (/^https?:\/\//i.test(path) || /^data:/i.test(path)) {
    return path
  }
  if (path.startsWith('/api/') || path.startsWith('/files/') || path.startsWith('/profile')) {
    return `${apiUrl}${path}`
  }
  return `${apiUrl}/api/file?filename=${encodeURIComponent(path)}`
})

const selectProfilePicture = () => {
  pictureInput.value?.click()
}

const onProfilePictureSelected = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) {
    return
  }

  const allowedTypes = ['image/jpg', 'image/jpeg', 'image/png', 'image/gif', 'image/webp']
  const allowedExtensions = /\.(jpg|jpeg|png|gif|webp)$/i
  if (!allowedTypes.includes(file.type) || !allowedExtensions.test(file.name)) {
    toast.add({
      severity: 'warn',
      summary: 'Nur JPG, JPEG, PNG, GIF oder WebP werden unterstützt',
      life: 5000,
    })
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.add({
      severity: 'warn',
      summary: 'Das Profilbild darf nicht größer als 5 MB sein',
      life: 5000,
    })
    return
  }

  picturePreview.value = URL.createObjectURL(file)
  changingPicture.value = true
  const response = await changeProfilePicture(file)
  changingPicture.value = false

  if (!response) {
    URL.revokeObjectURL(picturePreview.value)
    picturePreview.value = undefined
    toast.add({
      severity: 'error',
      summary: 'Profilbild konnte nicht geändert werden',
      life: 5000,
    })
    return
  }

  const data = response.data
  const path =
    (typeof data === 'object' && data
      ? (data.profilePicturePath ?? data.profilePicture ?? data.picturePath)
      : undefined) ?? (typeof data === 'string' ? data : undefined)

  if (typeof path === 'string') {
    authStore.setProfilePicturePath(path)
  }
  URL.revokeObjectURL(picturePreview.value)
  picturePreview.value = undefined
  toast.add({
    severity: 'success',
    summary: 'Profilbild erfolgreich geändert',
    life: 3000,
  })
}

const changePassword = async () => {
  if (!passwordForm.currentPassword || !passwordForm.newPassword) {
    toast.add({
      severity: 'warn',
      summary: 'Alle Passwortfelder werden benötigt',
      life: 4000,
    })
    return
  }

  if (passwordForm.newPassword !== passwordForm.confirmation) {
    toast.add({
      severity: 'warn',
      summary: 'Die neuen Passwörter stimmen nicht überein',
      life: 4000,
    })
    return
  }

  saving.value = true
  const changed = await authStore.changePassword(
    passwordForm.currentPassword,
    passwordForm.newPassword,
  )
  saving.value = false

  if (!changed) {
    toast.add({
      severity: 'error',
      summary: 'Passwortänderung fehlgeschlagen',
      life: 5000,
    })
    return
  }

  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmation = ''
  toast.add({
    severity: 'success',
    summary: 'Passwort erfolgreich geändert',
    life: 3000,
  })
}
</script>

<template>
  <main class="profile-page">
    <header class="profile-header">
      <div class="profile-picture">
        <img
          v-if="profilePictureUrl"
          :src="profilePictureUrl"
          :alt="`Profilbild von ${username}`"
        />
        <div v-else class="avatar" aria-hidden="true">{{ username.charAt(0).toUpperCase() }}</div>
        <input
          ref="pictureInput"
          class="picture-input"
          type="file"
          accept=".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp"
          @change="onProfilePictureSelected"
        />
        <Button
          type="button"
          icon="pi pi-camera"
          rounded
          :loading="changingPicture"
          aria-label="Profilbild ändern"
          v-tooltip.bottom="'Bild ändern'"
          @click="selectProfilePicture"
        />
      </div>
      <div>
        <p class="eyebrow">Mein Konto</p>
        <h1>{{ username }}</h1>
        <p>Verwalte deine Kontoinformationen und dein Passwort.</p>
      </div>
    </header>

    <div class="profile-grid">
      <section class="profile-card">
        <h2>Kontoinformationen</h2>
        <dl>
          <div>
            <dt>Benutzername</dt>
            <dd>{{ username }}</dd>
          </div>
          <div>
            <dt>
              Rollen (können nur von Administratoren in der Benutzerverwaltung geändert werden)
            </dt>
            <dd>
              <span v-for="role in roles" :key="role" class="role-chip">{{ role }}</span>
              <span v-if="roles.length === 0" class="muted">Keine Rolle zugewiesen</span>
            </dd>
          </div>
        </dl>
      </section>

      <section class="profile-card">
        <h2>Passwort ändern</h2>
        <form @submit.prevent="changePassword">
          <label for="current-password">Aktuelles Passwort</label>
          <InputPassword
            id="current-password"
            v-model="passwordForm.currentPassword"
            :feedback="false"
            toggleMask
            fluid
          />

          <label for="new-password">Neues Passwort</label>
          <InputPassword id="new-password" v-model="passwordForm.newPassword" toggleMask fluid />

          <label for="password-confirmation">Neues Passwort bestätigen</label>
          <InputPassword
            id="password-confirmation"
            v-model="passwordForm.confirmation"
            :feedback="false"
            toggleMask
            fluid
          />

          <Button type="submit" :loading="saving" label="Passwort ändern" />
        </form>
      </section>
    </div>
  </main>
</template>
