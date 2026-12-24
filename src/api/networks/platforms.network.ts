import { http } from '@/api/http'
import { getParamsFromPath, getPathWithParams, convertParamsToURL } from '@/helpers/url.helper'
import type { PlatformInput } from '@/types/common'

const PLATFORMS_ENDPOINTS = {
  pageableGamePlatforms: '/platforms/games',
  pageableSoftwarePlatforms: '/platforms/softwares',
  allGamePlatforms: '/platforms/games/list',
  allSoftwarePlatforms: '/platforms/softwares/list',
  createGamePlatform: '/platforms/games',
  createSoftwarePlatform: '/platforms/softwares',
  editGamePlatform: '/platforms/games/:id',
  editSoftwarePlatform: '/platforms/softwares/:id',
  deleteGamePlatform: '/platforms/games/:id',
  deleteSoftwarePlatform: '/platforms/softwares/:id',
}

const getPageableGamePlatforms = async (params?: Record<string, string | string[]>) => {
  try {
    let path = PLATFORMS_ENDPOINTS.pageableGamePlatforms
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

const getPageableSoftwarePlatforms = async (params?: Record<string, string | string[]>) => {
  try {
    let path = PLATFORMS_ENDPOINTS.pageableSoftwarePlatforms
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

const getAllGamePlatforms = async () => {
  try {
    const response = await http.get(PLATFORMS_ENDPOINTS.allGamePlatforms)
    return response?.data
  } catch (e) {
    console.error(e)
    return false
  }
}

const getAllSoftwarePlatforms = async () => {
  try {
    const response = await http.get(PLATFORMS_ENDPOINTS.allSoftwarePlatforms)
    return response?.data
  } catch (e) {
    console.error(e)
    return false
  }
}

const createGamePlatform = async (body: PlatformInput) => {
  try {
    const response = await http.post(PLATFORMS_ENDPOINTS.createGamePlatform, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const createSoftwarePlatform = async (body: PlatformInput) => {
  try {
    const response = await http.post(PLATFORMS_ENDPOINTS.createSoftwarePlatform, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const editGamePlatform = async (id: number, body: PlatformInput) => {
  try {
    let path = PLATFORMS_ENDPOINTS.editGamePlatform
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id: String(id),
      })
    }
    const response = await http.put(path, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const editSoftwarePlatform = async (id: number, body: PlatformInput) => {
  try {
    let path = PLATFORMS_ENDPOINTS.editSoftwarePlatform
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id: String(id),
      })
    }
    const response = await http.put(path, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const deleteGamePlatform = async (id: number) => {
  try {
    let path = PLATFORMS_ENDPOINTS.deleteGamePlatform
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id: String(id),
      })
    }
    const response = await http.delete(path)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const deleteSoftwarePlatform = async (id: number) => {
  try {
    let path = PLATFORMS_ENDPOINTS.deleteSoftwarePlatform
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id: String(id),
      })
    }
    const response = await http.delete(path)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

export {
  getPageableGamePlatforms,
  getPageableSoftwarePlatforms,
  getAllGamePlatforms,
  getAllSoftwarePlatforms,
  createGamePlatform,
  createSoftwarePlatform,
  editGamePlatform,
  editSoftwarePlatform,
  deleteGamePlatform,
  deleteSoftwarePlatform,
}
