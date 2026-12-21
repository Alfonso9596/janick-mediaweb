import { http } from '@/api/http'
import { getParamsFromPath, getPathWithParams, convertParamsToURL } from '@/helpers/url.helper'
import type { SoftwareInput } from '@/types/common'

const SOFTWARES_ENDPOINTS = {
  pageableSoftwares: '/softwares',
  softwareById: '/softwares/:id',
  createSoftware: '/softwares',
  deleteSoftware: '/softwares/:id',
  editSoftware: '/softwares/:id',
  softwareFiles: '/softwares/:id/files',
  addRating: '/softwares/rating'
}

const getPageableSoftwares = async (params?: Record<string, string | string[]>) => {
  try {
    let path = SOFTWARES_ENDPOINTS.pageableSoftwares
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

const getSoftwareById = async (id: string) => {
  try {
    let path = SOFTWARES_ENDPOINTS.softwareById
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id,
      })
    }
    const response = await http.get(path)
    return response?.data
  } catch (e) {
    console.error(e)
    return false
  }
}

const createNewSoftware = async (body: SoftwareInput) => {
  try {
    const response = await http.post(SOFTWARES_ENDPOINTS.createSoftware, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const deleteSoftware = async (id: number) => {
  try {
    let path = SOFTWARES_ENDPOINTS.deleteSoftware
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id: String(id)
      })
    }
    const response = await http.delete(path)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const editSoftware = async (id: number, body: SoftwareInput) => {
  try {
    let path = SOFTWARES_ENDPOINTS.editSoftware
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id: String(id)
      })
    }
    const response = await http.put(path, body)
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

const getSoftwareFiles = async (id: string) => {
  try {
    let path = SOFTWARES_ENDPOINTS.softwareFiles
    if (getParamsFromPath(path)?.length) {
      path = getPathWithParams(path, {
        id
      })
    }
    const response = await http.get(path)
    return response?.data
  } catch (e) {
    console.error(e)
    return false
  }
}

const addRating = async (id: number, rating: number) => {
  try {
    const response = await http.post(SOFTWARES_ENDPOINTS.addRating, {
      id,
      rating
    })
    return response
  } catch (e) {
    console.error(e)
    return false
  }
}

export {
  getPageableSoftwares,
  getSoftwareById,
  createNewSoftware,
  deleteSoftware,
  editSoftware,
  getSoftwareFiles,
  addRating,
  SOFTWARES_ENDPOINTS
}
export default { getPageableSoftwares }
