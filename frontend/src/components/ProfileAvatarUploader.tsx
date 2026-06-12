import { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { useUploadAvatar } from '@/hooks/use-profile'
import { getServerUrl } from '@/lib/api'

interface ProfileAvatarUploaderProps {
  currentAvatar?: string | null
  username: string
}

export const ProfileAvatarUploader = ({ currentAvatar, username }: ProfileAvatarUploaderProps) => {
  const [preview, setPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadMutation = useUploadAvatar()

  const getAvatarUrl = () => {
    if (preview) return preview
    return getServerUrl(currentAvatar)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(
        { file: selectedFile, onProgress: setProgress },
        {
          onSuccess: () => {
            setSelectedFile(null)
            setPreview(null)
            setProgress(0)
          },
        }
      )
    }
  }

  const handleCancel = () => {
    setSelectedFile(null)
    setPreview(null)
    setProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <div
        className="relative group cursor-pointer"
        onClick={() => !selectedFile && fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <Avatar className="h-32 w-32">
          <AvatarImage src={getAvatarUrl()} alt={username} />
          <AvatarFallback className="bg-primary text-background text-2xl">
            {username?.[0]?.toUpperCase() ?? 'U'}
          </AvatarFallback>
        </Avatar>
        {!selectedFile && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            <ImageIcon className="h-8 w-8 text-white" />
          </div>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className="hidden"
      />

      {selectedFile && (
        <div className="w-full max-w-xs space-y-3">
          {progress > 0 && progress < 100 && (
            <div className="space-y-1">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-text-secondary text-center">{progress}%</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleUpload}
              disabled={uploadMutation.isPending}
              className="flex-1"
            >
              {uploadMutation.isPending ? 'Uploading...' : 'Upload'}
            </Button>
            <Button
              variant="secondary"
              onClick={handleCancel}
              disabled={uploadMutation.isPending}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {!selectedFile && (
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          className="gap-2"
        >
          <Upload className="h-4 w-4" />
          Upload New Avatar
        </Button>
      )}
    </div>
  )
}
