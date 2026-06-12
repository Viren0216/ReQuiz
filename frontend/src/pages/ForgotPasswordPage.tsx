import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { AuthLayout } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { useForgotPassword } from '@/hooks/use-auth'
import { forgotPasswordSchema } from '@/lib/zod-schemas'

type ForgotPasswordFormInputs = z.infer<typeof forgotPasswordSchema>

export function ForgotPasswordPage() {
  const [emailSent, setEmailSent] = useState(false)
  const forgotPasswordMutation = useForgotPassword()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormInputs>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async (data: ForgotPasswordFormInputs) => {
    try {
      await forgotPasswordMutation.mutateAsync(data)
      toast.success('Password reset email sent! Check your inbox (and server logs for token).')
      setEmailSent(true)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send reset email.')
    }
  }

  if (emailSent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="A password reset link has been sent to your inbox"
      >
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-text-muted mb-6">
              If you don't see the email, check your spam folder or server logs for the token.
            </p>
            <Button asChild>
              <Link to="/login">Back to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your email address and we'll send you a reset link"
    >
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
              />
              {errors.email && <p className="text-sm text-error">{errors.email.message}</p>}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || forgotPasswordMutation.isPending}
            >
              {forgotPasswordMutation.isPending ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-text-muted">
            Remember your password?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
