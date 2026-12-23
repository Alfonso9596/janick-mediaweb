<script setup lang="ts">
import { reactive } from 'vue'
import { Button, Textarea } from 'primevue'

const props = defineProps({
  placeholder: {
    type: String,
    required: false,
  },
  submitLabel: {
    type: String,
    required: false,
  },
  loading: {
    type: Boolean,
    required: false,
  }
})

const emit = defineEmits<{
  submit: [content: string];
  cancel: [];
}>()

const state = reactive<{
  content: string
}>({
  content: ''
})

function submitComment() {
  const value = state.content.trim()

  if (!value || value.length === 0) {
    return
  }

  emit('submit', value)
  state.content = ''
}

function cancelComment() {
  state.content = ''
  emit('cancel')
}
</script>

<template>
  <div class="comment-form">
    <Textarea
      v-model="state.content"
      :placeholder="props.placeholder || 'Schreibe einen Kommentar...'"
      rows="3"
      autoResize
      fluid
      :disabled="props.loading"
      @keydown.ctrl.enter="submitComment"
    />
    <div class="comment-form__actions">
      <Button
        label="Abbrechen"
        icon="pi pi-times"
        class="p-button-text mr-2"
        :disabled="props.loading || !state.content"
        @click="cancelComment"
      />
      <Button
        :label="props.submitLabel || 'Senden'"
        icon="pi pi-send"
        :loading="props.loading"
        :disabled="props.loading || !state.content"
        @click="submitComment"
      />
    </div>
  </div>
</template>

<style scoped>
.comment-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.comment-form__actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
}
</style>
