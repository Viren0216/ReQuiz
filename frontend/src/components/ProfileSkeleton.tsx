import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'

export const ProfileSkeleton = () => {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="p-6">
        <div className="flex flex-col items-center space-y-6">
          <Skeleton className="h-32 w-32 rounded-full" />
          <div className="space-y-3 w-full max-w-sm">
            <Skeleton className="h-8 w-3/4 mx-auto" />
            <Skeleton className="h-5 w-1/2 mx-auto" />
            <Skeleton className="h-5 w-2/3 mx-auto" />
          </div>
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
