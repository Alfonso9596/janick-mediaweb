import { http } from '@/api/http'
import { getParamsFromPath, getPathWithParams, convertParamsToURL } from '@/helpers/url.helper'

const SEARCH_ENDPOINTS = {
  searchAll: '/search',
}

const getSearchAll = async (params?: Record<string, string | string[]>) => {
  try {
    let path = SEARCH_ENDPOINTS.searchAll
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

export { getSearchAll }
