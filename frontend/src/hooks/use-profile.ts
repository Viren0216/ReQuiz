import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { profileApi } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import type { UpdateProfileDto, ChangePasswordDto, UserResponse } from '@/types'
import { toast } from 'sonner'

export const useProfile = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  return useQuery<UserResponse>({
    queryKey: ['profile'],
    queryFn: profileApi.getProfile,
    // Only fetch when the user has a valid access token in memory. Without
    // this the query fires on a freshly-loaded unauthenticated session and
    // 401-loops in the console.
    enabled: isAuthenticated,
  })
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: (dto: UpdateProfileDto) => profileApi.updateProfile(dto),
    onSuccess: (data) => {
      const user = useAuthStore.getState().user
      if (user) {
        const updatedUser = { ...user, ...data }
        setAuth(
          updatedUser,
          useAuthStore.getState().accessToken!,
          useAuthStore.getState().refreshToken!
        )
      }
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
      if (data.isVerified === false) {
        toast.success('Profile updated. Please check your email to re-verify your new address.')
      } else {
        toast.success('Profile updated successfully!')
      }
    },
    onError: (error) => {
      toast.error('Failed to update profile')
      console.error('Update profile error:', error)
    },
  })
}

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (dto: ChangePasswordDto) => profileApi.changePassword(dto),
    onSuccess: () => {
      toast.success('Password changed successfully!')
    },
    onError: (error) => {
      toast.error('Failed to change password')
      console.error('Change password error:', error)
    },
  })
}

export const useUploadAvatar = () => {
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: (data: { file: File; onProgress?: (progress: number) => void }) =>
      profileApi.uploadAvatar(data.file, data.onProgress),
    onSuccess: (data) => {
      const user = useAuthStore.getState().user
      if (user) {
        const updatedUser = { ...user, ...data }
        setAuth(
          updatedUser,
          useAuthStore.getState().accessToken!,
          useAuthStore.getState().refreshToken!
        )
      }
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
      toast.success('Avatar uploaded successfully!')
    },
    onError: (error) => {
      toast.error('Failed to upload avatar')
      console.error('Upload avatar error:', error)
    },
  })
}
