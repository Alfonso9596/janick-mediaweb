import { http } from '@/api/http'
import { getParamsFromPath, getPathWithParams, convertParamsToURL } from '@/helpers/url.helper'
import type { CommentInput } from '@/types/common'

const COMMENTS_ENDPOINTS = {
  pageableComments: '/comments',
  createComment: '/comments',
  likeComment: '/comments/:id/like',
  unlikeComment: '/comments/:id/like',
}

const getPageableComments = async (params?: Record<string, string | string[]>) => {
  try {
    let path = COMMENTS_ENDPOINTS.pageableComments
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, params as Record<string, string | string[]>)
    }
    if (params) {
      const convertedParams = convertParamsToURL(params)
      path = `${path}?${convertedParams}`
    }
    const response = await http.get(path)
    return response?.data
  } catch (e) {
    console.error(e)
    return false
  }
}

const createNewComment = async (body: CommentInput) => {
  try {
    const response = await http.post(COMMENTS_ENDPOINTS.createComment, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const likeComment = async (id: string) => {
  try {
    let path = COMMENTS_ENDPOINTS.likeComment
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id,
      })
    }
    const response = await http.post(path)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const unlikeComment = async (id: string) => {
  try {
    let path = COMMENTS_ENDPOINTS.unlikeComment
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id,
      })
    }
    const response = await http.post(path)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

export { getPageableComments, createNewComment, likeComment, unlikeComment }
