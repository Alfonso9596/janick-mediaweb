import { defineStore } from 'pinia'
import { ref, type Ref } from 'vue'
import {
  changePasswordRequest,
  loginRequest,
  refreshTokenRequest,
  registerRequest,
} from '@/api/networks/authentication.network'

enum AUTH_KEYS {
  ACCESS_TOKEN = 'ACCESS_TOKEN',
  REFRESH_TOKEN = 'REFRESH_TOKEN',
  USER = 'USER',
  ROLES = 'ROLES',
  PROFILE_PICTURE_PATH = 'PROFILE_PICTURE_PATH',
}

const parseJwt = (token: string | undefined) => {
  if (!token) {
    return
  }
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replaceAll('-', '+').replaceAll('_', '/')
  const jsonPayload = decodeURIComponent(
    globalThis
      .atob(base64)
      .split('')
      .map(function (c) {
        return '%' + ('00' + c.codePointAt(0)!.toString(16)).slice(-2)
      })
      .join(''),
  )

  return JSON.parse(jsonPayload)
}

async function register(username: string | undefined, password: string | undefined) {
  if (!username || !password) {
    return false
  }
  const response = await registerRequest(username, password)
  if (!response) {
    return false
  }

  return true
}

async function changePassword(currentPassword: string, newPassword: string) {
  if (!currentPassword || !newPassword) {
    return false
  }
  const response = await changePasswordRequest(currentPassword, newPassword)
  if (!response) {
    return false
  }

  return true
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken: Ref<string | undefined> = ref(
    localStorage.getItem(AUTH_KEYS.ACCESS_TOKEN) || undefined,
  )
  const refreshToken: Ref<string | undefined> = ref(
    localStorage.getItem(AUTH_KEYS.REFRESH_TOKEN) || undefined,
  )
  const user: Ref<string | undefined> = ref(localStorage.getItem(AUTH_KEYS.USER) || undefined)
  const roles: Ref<string[] | undefined> = ref(
    localStorage.getItem(AUTH_KEYS.ROLES)?.split(',') || undefined,
  )
  const profilePicturePath: Ref<string | undefined> = ref(
    localStorage.getItem(AUTH_KEYS.PROFILE_PICTURE_PATH) || undefined,
  )

  const decodedToken: Ref<Record<string, unknown> | undefined> = ref(parseJwt(accessToken.value))
  const decodedRefreshToken: Ref<Record<string, unknown> | undefined> = ref(
    parseJwt(refreshToken.value),
  )

  async function isAuthenticatedAsync() {
    if (!accessToken.value && !refreshToken.value) {
      await logout()
      return false
    }

    if (isTokenValid(decodedToken.value)) {
      return true
    }

    const response = await fetchRefreshToken()
    if (!response) {
      await logout()
    }
    return response
  }

  const hasRole = (role: string) => {
    return roles.value?.includes(role)
  }

  const hasAnyRole = (roleList: string[]) => {
    return roleList.some((role) => hasRole(role))
  }

  async function logout() {
    removeTokens()
  }

  function isUserAdmin() {
    if (!user.value) {
      return false
    }

    if (user.value && typeof user.value === 'string') {
      const userData = JSON.parse(user.value)
      if (userData.roles?.includes('ADMIN')) {
        return true
      }
    }
    return false
  }

  function isTokenValid(dt: Record<string, unknown> | undefined) {
    if (!dt) {
      return false
    }
    return Date.now() < (dt.exp as number) * 1000
  }

  function setTokens(t: string, rt: string, userValue: string): void {
    if (!t || !rt) {
      return
    }
    const userData = JSON.parse(userValue)
    const storedProfilePicturePath =
      userData.profilePicturePath ?? userData.profilePicture ?? userData.picturePath

    localStorage.setItem(AUTH_KEYS.ACCESS_TOKEN, t)
    localStorage.setItem(AUTH_KEYS.REFRESH_TOKEN, rt)
    localStorage.setItem(AUTH_KEYS.USER, userValue)
    localStorage.setItem(AUTH_KEYS.ROLES, userData.roles.join(','))
    if (typeof storedProfilePicturePath === 'string') {
      localStorage.setItem(AUTH_KEYS.PROFILE_PICTURE_PATH, storedProfilePicturePath)
    } else {
      localStorage.removeItem(AUTH_KEYS.PROFILE_PICTURE_PATH)
    }

    accessToken.value = t
    refreshToken.value = rt
    decodedToken.value = parseJwt(t)
    decodedRefreshToken.value = parseJwt(rt)
    user.value = userValue
    roles.value = userData.roles
    profilePicturePath.value =
      typeof storedProfilePicturePath === 'string' ? storedProfilePicturePath : undefined
  }

  function setProfilePicturePath(path: string): void {
    localStorage.setItem(AUTH_KEYS.PROFILE_PICTURE_PATH, path)
    profilePicturePath.value = path
  }

  function removeTokens(): void {
    localStorage.removeItem(AUTH_KEYS.ACCESS_TOKEN)
    localStorage.removeItem(AUTH_KEYS.REFRESH_TOKEN)
    localStorage.removeItem(AUTH_KEYS.USER)
    localStorage.removeItem(AUTH_KEYS.PROFILE_PICTURE_PATH)
    accessToken.value = undefined
    refreshToken.value = undefined
    decodedToken.value = undefined
    decodedRefreshToken.value = undefined
    user.value = undefined
    roles.value = undefined
    profilePicturePath.value = undefined
  }

  async function login(username: string | undefined, password: string | undefined) {
    if (!username || !password) {
      return false
    }
    const response = await loginRequest(username, password)
    if (!response) {
      return false
    }

    if (response.data.accessToken) {
      setTokens(
        response.data.accessToken,
        response.data.refreshToken,
        JSON.stringify(response.data),
      )
    }

    return true
  }

  async function fetchRefreshToken() {
    if (!isTokenValid(decodedRefreshToken.value)) {
      return false
    }
    const response = await refreshTokenRequest(refreshToken.value)
    if (!response) {
      return false
    }
    setTokens(response.data.accessToken, response.data.refreshToken, JSON.stringify(response.data))
    return true
  }

  return {
    accessToken,
    refreshToken,
    decodedToken,
    decodedRefreshToken,
    user,
    roles,
    profilePicturePath,
    setProfilePicturePath,
    login,
    register,
    changePassword,
    logout,
    isAuthenticatedAsync,
    hasRole,
    hasAnyRole,
    isUserAdmin,
    isTokenValid,
  }
})
