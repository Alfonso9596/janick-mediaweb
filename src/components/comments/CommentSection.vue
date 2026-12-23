<script setup lang="ts">
import { getPageableComments, createNewComment } from '@/api/networks/comments.network';
import type { Comment, MediaType } from '@/types/common';
import { reactive, watch, type PropType } from 'vue';
import CommentForm from './CommentForm.vue';
import { useToast } from 'primevue';

const toast = useToast()

const props = defineProps({
  mediaId: {
    type: Number,
    required: true
  },
  mediaType: {
    type: String as PropType<MediaType>,
    required: true
  }
})

const state = reactive<{
  comments: Comment[]
  loading: boolean
  submitting: boolean
  page: number
  pageSize: number
  totalRecords: number
  totalPages: number
  last: boolean
}>({
  comments: [],
  loading: false,
  submitting: false,
  page: 0,
  pageSize: 10,
  totalRecords: 0,
  totalPages: 0,
  last: true
})

const commentInput = reactive<{
  content: string
  mediaId: string
  mediaType: MediaType
  parentCommentId?: string | null
}>({
  content: '',
  mediaId: String(props.mediaId),
  mediaType: props.mediaType,
  parentCommentId: null
})

async function loadComments(loadMore = false) {
  if (props.mediaId === 0 || state.loading || (loadMore && state.last)) {
    return
  }

  state.loading = true

  if (loadMore) {
    state.page++
  } else {
    state.page = 0
  }

  const params = {
    mediaId: String(props.mediaId),
    mediaType: props.mediaType,
    page: String(state.page),
    pageSize: String(state.pageSize),
    sortBy: 'createdAt',
    sortDir: 'desc'
  }

  try {
    const response = await getPageableComments(params)

    if (loadMore) {
      state.comments.push(...response.content)
    } else {
      state.comments = response.content || []
    }

    state.totalRecords = response.totalElements
    state.totalPages = response.totalPages
    state.last = response.last

  } catch {
    if (loadMore) {
      state.page--
    }
    toast.add({
      severity: 'error',
      summary: 'Kommentare konnten nicht geladen werden',
      life: 5000
    })
  } finally {
    state.loading = false
  }
}

async function submitComment(content: string) {
  state.submitting = true

  commentInput.content = content
  commentInput.mediaId = String(props.mediaId)
  commentInput.mediaType = props.mediaType

  try {
    await createNewComment(commentInput)

    await loadComments()
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Kommentar konnte nicht erstellt werden',
      life: 5000
    })
  } finally {
    state.submitting = false
    toast.add({
      severity: 'success',
      summary: 'Kommentar wurde erstellt',
      life: 3000
    })
  }
}

async function refreshCommentData(commentId: number) {
  const comment = state.comments.find(c => c.id === commentId)

  if (!comment) return

  const params = {
    mediaId: String(props.mediaId),
    mediaType: props.mediaType,
    parentCommentId: String(commentId),
    page: String(state.page),
    pageSize: String(state.pageSize),
    sortBy: 'createdAt',
    sortDir: 'desc'
  }

  try {
    const response = await getPageableComments(params)
    comment.replyAmount = response.totalElements
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Antwortzahl konnte nicht aktualisiert werden',
      life: 5000
    })
  }
}

watch(
  () => [props.mediaId, props.mediaType],
  async () => {
    state.page = 0
    await loadComments()
  },
  {
    immediate: true
  }
)
</script>

<template>
  <div class="col-span-4 mt-5">
    <section class="comment-section">
      <header class="comment-seaction__header">
        <h4>Kommentare</h4>
      </header>

      <CommentForm
        :loading="state.submitting"
        @submit="submitComment"
      />

      <div v-if="state.loading && state.comments.length === 0" class="comment-section__loading">
        <p>Kommentare werden geladen...</p>
      </div>

      <div v-else-if="state.comments.length === 0" class="comment-section__empty">
        <i class="pi pi-comments"></i>
        <p>Sei der Erste, der einen Kommentar abgibt!</p>
      </div>

      <div v-else class="comment-section__list">
        <article v-for="comment in state.comments" :key="comment.id" class="comment-section__item">
          <CommentItem
            :comment="comment"
            :mediaId="props.mediaId"
            :mediaType="props.mediaType"
            :replyAmount="comment.replyAmount"
            @refresh="refreshCommentData"
          />
        </article>
      </div>

      <div
        v-if="state.comments.length > 0 && !state.last"
        class="comment-section__load-more"
      >
        <Button
          label="Mehr Kommentare laden"
          icon="pi pi-chevron-down"
          iconPos="right"
          severity="secondary"
          outlined
          :loading="state.loading"
          :disabled="state.loading"
          @click="loadComments(true)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.comment-section {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.comment-section__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.comment-section__header h4 {
    margin: 0;
    font-size: 1.4rem;
}

.comment-section__list {
    display: flex;
    flex-direction: column;
}

.comment-section__item {
    padding: 1.25rem 0;
    border-bottom: 1px solid var(--p-content-border-color);
}

.comment-section__loading,
.comment-section__empty {
    padding: 2rem;
    text-align: center;
    color: var(--p-text-muted-color);
}

.comment-section__empty i {
    font-size: 2rem;
}

.comment-section__load-more {
  display: flex;
  justify-content: center;
  padding: 1rem 0;
}
</style>
