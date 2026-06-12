import { Button } from '@/components/ui/button'
import { ProfileAvatarUploader } from '@/components/ProfileAvatarUploader'
import { UpdateProfileForm } from '@/components/UpdateProfileForm'
import { ChangePasswordForm } from '@/components/ChangePasswordForm'
import { ProfileSkeleton } from '@/components/ProfileSkeleton'
import { useProfile } from '@/hooks/use-profile'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { MainLayout } from '@/components/MainLayout'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'

export const EditProfilePage = () => {
  const { data: user, isLoading, error } = useProfile()

  if (isLoading) {
    return (
      <MainLayout maxWidth="sm">
        <ProfileSkeleton />
      </MainLayout>
    )
  }

  if (error || !user) {
    return (
      <MainLayout maxWidth="sm">
        <div className="text-center py-16">
          <p className="text-sm text-error">Failed to load profile</p>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout maxWidth="sm">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/profile">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Edit Profile</h1>
            <p className="text-sm text-text-secondary">Update your account details</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <ProfileAvatarUploader
                currentAvatar={user.profileImage}
                username={user.username}
              />
            </CardContent>
          </Card>

          <UpdateProfileForm user={user} />

          <Separator />

          <div className="pb-6">
            <h2 className="text-base font-semibold mb-1">Change Password</h2>
            <p className="text-sm text-text-secondary mb-4">Update your password to keep your account secure</p>
            <ChangePasswordForm />
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
