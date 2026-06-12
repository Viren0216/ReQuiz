import { useEffect, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { AuthLayout } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { useVerifyEmail, useResendVerificationEmail } from '@/hooks/use-auth'
import { resendVerificationSchema } from '@/lib/zod-schemas'

type ResendFormInputs = z.infer<typeof resendVerificationSchema>

export function VerifyEmailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [token, setToken] = useState(searchParams.get('token') || '')
  const [isVerifying, setIsVerifying] = useState(false)
  const [isVerified, setIsVerified] = useState(false)

  const verifyMutation = useVerifyEmail()
  const resendMutation = useResendVerificationEmail()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResendFormInputs>({
    resolver: zodResolver(resendVerificationSchema),
  })

  // Auto verify if token is in URL
  useEffect(() => {
    const urlToken = searchParams.get('token')
    if (urlToken && !isVerified && !isVerifying) {
      handleVerify(urlToken)
    }
  }, [searchParams])

  const handleVerify = async (tokenToVerify: string) => {
    if (!tokenToVerify) return

    setIsVerifying(true)
    try {
      await verifyMutation.mutateAsync(tokenToVerify)
      toast.success('Email verified successfully! You can now log in.')
      setIsVerified(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Verification failed. Please try again.')
      setIsVerifying(false)
    }
  }

  const handleResend = async (data: ResendFormInputs) => {
    try {
      await resendMutation.mutateAsync(data)
      toast.success('Verification email resent! Please check your inbox (and server logs for token).')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend verification email.')
    }
  }

  if (isVerified) {
    return (
      <AuthLayout
        title="Email Verified!"
        subtitle="Your account is now active. Redirecting to login..."
      >
        <div className="text-center text-success text-lg">
          🎉 Email verified! Redirecting...
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the verification token or click the link in your email"
    >
      <Card>
        <CardContent className="pt-6 space-y-6">
          {/* Manual Token Input */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token">Verification Token</Label>
              <Input
                id="token"
                type="text"
                placeholder="Enter verification token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={() => handleVerify(token)}
              disabled={!token || isVerifying || verifyMutation.isPending}
            >
              {isVerifying || verifyMutation.isPending ? 'Verifying...' : 'Verify Email'}
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface px-2 text-text-muted">or</span>
            </div>
          </div>

          {/* Resend Email */}
          <form onSubmit={handleSubmit(handleResend)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resend-email">Email</Label>
              <Input
                id="resend-email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
              />
              {errors.email && <p className="text-sm text-error">{errors.email.message}</p>}
            </div>
            <Button
              type="submit"
              variant="outline"
              className="w-full"
              disabled={resendMutation.isPending}
            >
              {resendMutation.isPending ? 'Sending...' : 'Resend Verification Email'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
