import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { getServerUrl } from '@/lib/api'
import type { UserResponse } from '@/types'

interface ProfileCardProps {
  user: UserResponse
}

export const ProfileCard = ({ user }: ProfileCardProps) => {
  const avatarUrl = getServerUrl(user.profileImage)

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="flex flex-col items-center pt-8">
        <Avatar className="h-32 w-32">
          <AvatarImage src={avatarUrl} alt={user.username} />
          <AvatarFallback className="bg-primary text-background text-2xl">
            {user.username?.[0]?.toUpperCase() ?? 'U'}
          </AvatarFallback>
        </Avatar>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <div className="text-center space-y-4">
          <div>
            <h2 className="text-2xl font-bold">{user.username}</h2>
            <p className="text-muted-foreground">{user.email}</p>
          </div>

          <div className="flex justify-center gap-2 flex-wrap">
            <Badge variant="secondary">{user.role}</Badge>
            <Badge variant={user.isVerified ? 'default' : 'destructive'}>
              {user.isVerified ? 'Verified' : 'Unverified'}
            </Badge>
            <Badge variant={user.isActive ? 'default' : 'destructive'}>
              {user.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          {user.totalPoints !== undefined && (
            <div className="flex justify-center gap-8 pt-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{user.totalPoints}</p>
                <p className="text-sm text-muted-foreground">Total Points</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
