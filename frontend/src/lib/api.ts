import axios from 'axios'
import { useAuthStore } from '@/stores/auth-store'
import { queryClient } from './react-query'
import type { UserResponse, UpdateProfileDto, ChangePasswordDto } from '@/types'

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

/**
 * Build a full URL for a server-relative path (e.g. `/uploads/avatars/x.jpg`).
 * The backend serves `/uploads` at the server root, so the API base path must
 * be stripped before concatenation.
 */
export const getServerUrl = (path: string | null | undefined): string | undefined => {
  if (!path) return undefined
  if (/^https?:\/\//i.test(path)) return path
  return `${SERVER_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

const api = axios.create({
  baseURL: API_BASE_URL,
  // Do NOT set a default Content-Type here. Setting it to application/json
  // globally causes the avatar upload (FormData) to either send the wrong
  // type or send multipart/form-data without the boundary that the server's
  // multer middleware needs. Letting axios pick per-request avoids both bugs.
})

// Request interceptor to add access token
api.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor to handle 401 (unauthorized) and refresh tokens
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value: any) => void
  reject: (reason?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const refreshToken = useAuthStore.getState().refreshToken

    if (error.response?.status === 401 && !originalRequest._retry && refreshToken) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const { data } = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          { token: refreshToken },
        )

        useAuthStore.getState().setAuth(data.user, data.accessToken, data.refreshToken)

        processQueue(null, data.accessToken)
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        useAuthStore.getState().logout()
        queryClient.clear()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

// Profile API functions
export const profileApi = {
  // GET /api/profile/me returns { data: UserResponse }.
  // (Note: this is different from /api/auth/me which returns { user: ... } —
  // do not confuse the two; that's exactly the bug that made the page return
  // `undefined` to React Query and log "Query data cannot be undefined".)
  getProfile: async (): Promise<UserResponse> => {
    const response = await api.get<{ data: UserResponse }>('/profile/me')
    return response.data.data
  },

  updateProfile: async (dto: UpdateProfileDto): Promise<UserResponse> => {
    const response = await api.put<{ data: UserResponse }>('/profile', dto)
    return response.data.data
  },

  changePassword: async (dto: ChangePasswordDto): Promise<void> => {
    await api.put('/profile/password', dto)
  },

  uploadAvatar: async (file: File, onProgress?: (progress: number) => void): Promise<UserResponse> => {
    const formData = new FormData()
    formData.append('avatar', file)
    const response = await api.post<{ data: UserResponse }>(
      '/profile/avatar',
      formData,
      {
        // Letting axios auto-set the Content-Type for FormData ensures the
        // multipart boundary is included. Setting it explicitly here would
        // either conflict with the JSON default or send a boundary-less
        // multipart header that multer can't parse.
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100)
            onProgress(progress)
          }
        },
      },
    )
    return response.data.data
  },
}

export default api
