<script setup lang="ts">
import {
  createNewComment,
  getPageableComments,
  likeComment,
  unlikeComment,
} from '@/api/networks/comments.network'
import type { Comment, MediaType } from '@/types/common'
import { Avatar, useToast } from 'primevue'
import { reactive, ref, watch, type PropType } from 'vue'
import CommentForm from './CommentForm.vue'
import { formatDate } from '@/helpers/format.helper.ts'

const apiUrl = import.meta.env.VITE_API_URL
const toast = useToast()

const props = defineProps({
  comment: {
    type: Object as PropType<Comment>,
    required: true,
  },
  mediaId: {
    type: Number,
    required: true,
  },
  mediaType: {
    type: String as PropType<MediaType>,
    required: true,
  },
  replyAmount: {
    type: Number,
    required: true,
  },
})

const state = reactive<{
  repliesLoaded: boolean
  replyFormVisible: boolean
  replySubmitting: boolean
  page: number
  last: boolean
}>({
  repliesLoaded: false,
  replyFormVisible: false,
  replySubmitting: false,
  page: 0,
  last: true,
})

const expandedReplies = ref(false)
const replies = ref<Comment[]>([])
const repliesLoading = ref(false)

const liked = ref(props.comment.likedByUser)
const likeCount = ref(props.comment.likes)
const likeLoading = ref(false)

const emit = defineEmits<{
  refresh: []
}>()

const commentInput = reactive<{
  content: string
  mediaId: string
  mediaType: MediaType
  parentCommentId?: string | null
}>({
  content: '',
  mediaId: String(props.mediaId),
  mediaType: props.mediaType,
  parentCommentId: String(props.comment.id),
})

watch(
  () => props.comment.likedByUser,
  (value) => {
    liked.value = value
  },
)

watch(
  () => props.comment.likes,
  (value) => {
    likeCount.value = value
  },
)

async function toggleReplies() {
  if (expandedReplies.value) {
    expandedReplies.value = false
    return
  }

  expandedReplies.value = true

  if (state.repliesLoaded) {
    return
  }

  await loadReplies()
}

async function loadReplies(loadMore = false) {
  if (repliesLoading.value || (loadMore && state.last)) {
    return
  }
  repliesLoading.value = true

  if (loadMore) {
    state.page++
  } else {
    state.page = 0
  }

  const params = {
    mediaId: String(props.mediaId),
    mediaType: props.mediaType,
    parentCommentId: String(props.comment.id),
    page: String(state.page),
    pageSize: '10',
    sortBy: 'createdAt',
    sortDir: 'desc',
  }

  try {
    const response = await getPageableComments(params)

    if (loadMore) {
      replies.value.push(...response.content)
    } else {
      replies.value = response.content
    }

    state.last = response.last
    state.repliesLoaded = true
  } catch {
    if (loadMore) {
      state.page--
    }
    toast.add({
      severity: 'error',
      summary: 'Fehler beim Laden der antworten',
      life: 5000,
    })
  } finally {
    repliesLoading.value = false
  }
}

async function submitReply(content: string) {
  state.replySubmitting = true
  commentInput.content = content

  try {
    await createNewComment(commentInput)

    state.replyFormVisible = false

    expandedReplies.value = true
    state.repliesLoaded = false

    await loadReplies()

    emit('refresh')
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Kommentar konnte nicht erstellt werden',
      life: 5000,
    })
  } finally {
    state.replySubmitting = false
    toast.add({
      severity: 'success',
      summary: 'Kommentar wurde erstellt',
      life: 3000,
    })
  }
}

async function toggleLike() {
  if (likeLoading.value) return

  likeLoading.value = true

  try {
    if (liked.value) {
      await unlikeComment(String(props.comment.id))
      liked.value = false
      likeCount.value = Math.max(0, likeCount.value - 1)
    } else {
      await likeComment(String(props.comment.id))
      liked.value = true
      likeCount.value++
    }
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Der "Gefällt mir" Status konnte nicht geändert werden',
      life: 5000,
    })
  } finally {
    likeLoading.value = false
  }
}
</script>

<template>
  <article class="comment-item">
    <div class="comment-item__header">
      <Avatar
        v-if="props.comment.user.profilePicturePath"
        :image="`${apiUrl}/api/file?filename=${encodeURIComponent(props.comment.user.profilePicturePath)}`"
        shape="circle"
      />
      <Avatar
        v-else
        :label="props.comment.user.username?.charAt(0).toUpperCase() ?? '?'"
        shape="circle"
      />

      <div class="comment-item__author">
        <strong>{{ props.comment.user.username }}</strong>
        <small>{{ formatDate(props.comment.createdAt) }}</small>
      </div>
    </div>

    <p class="comment-item__content">
      {{ props.comment.content }}
    </p>

    <div class="comment-item__actions">
      <Button
        :label="`Gefällt mir (${likeCount})`"
        :icon="liked ? 'pi pi-thumbs-up-fill' : 'pi pi-thumbs-up'"
        :severity="liked ? 'primary' : 'secondary'"
        text
        size="small"
        :loading="likeLoading"
        :disabled="likeLoading"
        @click="toggleLike"
      />

      <Button
        :label="expandedReplies ? 'Antworten verbergen' : `Antworten zeigen (${props.replyAmount})`"
        icon="pi pi-comments"
        severity="secondary"
        text
        size="small"
        :disabled="props.replyAmount < 1"
        @click="toggleReplies"
      />

      <Button
        label="Antworten"
        icon="pi pi-reply"
        severity="secondary"
        text
        size="small"
        @click="state.replyFormVisible = !state.replyFormVisible"
      />
    </div>

    <div v-if="state.replyFormVisible" class="comment-item__reply-form">
      <CommentForm
        placeholder="Antwort verfassen..."
        submitLabel="Antworten"
        :loading="state.replySubmitting"
        @submit="submitReply"
        @cancel="state.replyFormVisible = false"
      />
    </div>

    <div v-if="expandedReplies" class="comment-item__replies">
      <div v-if="repliesLoading && replies.length === 0" class="comment-item__loading">
        Antworten werden geladen...
      </div>

      <CommentItem
        v-for="reply in replies"
        :key="reply.id"
        :comment="reply"
        :mediaId="props.mediaId"
        :mediaType="props.mediaType"
        :replyAmount="reply.replyAmount"
        @refresh="loadReplies"
      />

      <p v-if="state.repliesLoaded && replies.length === 0" class="comment-item__empty">
        Keine Antworten
      </p>

      <Button
        v-if="state.repliesLoaded && !state.last"
        label="Mehr Antworten laden"
        icon="pi pi-chevron-down"
        iconPos="right"
        severity="secondary"
        text
        size="small"
        :loading="repliesLoading"
        :disabled="repliesLoading"
        @click="loadReplies(true)"
      />
    </div>
  </article>
</template>
