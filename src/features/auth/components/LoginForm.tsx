import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PasswordInput from '@/components/ui/PasswordInput'
import { loginSchema } from '@/schemas/auth'
import { ApiError } from '@/api/ApiError'
import { useLoginMutation } from '@/queries/auth'

interface LoginFormProps {
  onSuccess: () => void
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const loginMutation = useLoginMutation()
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<z.input<typeof loginSchema>, unknown, z.output<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (values: z.output<typeof loginSchema>) => {
    clearErrors('root.server')

    try {
      await loginMutation.mutateAsync(values)
      onSuccess()
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? error.fieldErrors : {}
      let hasFieldErrors = false

      if (fieldErrors.email) {
        setError('email', { type: 'server', message: fieldErrors.email })
        hasFieldErrors = true
      }
      if (fieldErrors.password) {
        setError('password', { type: 'server', message: fieldErrors.password })
        hasFieldErrors = true
      }

      if (!hasFieldErrors) {
        setError('root.server', {
          type: 'server',
          message:
            error instanceof Error ? error.message : 'Unable to log in right now.',
        })
      }
    }
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => clearErrors('root.server')}
      noValidate
    >
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        {...register('email')}
        error={errors.email?.message}
      />
      <PasswordInput
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        {...register('password')}
        error={errors.password?.message}
      />
      {errors.root?.server?.message && (
        <p className="text-sm text-danger" role="alert">
          {errors.root.server.message}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Logging in…' : 'Login'}
      </Button>
    </form>
  )
}
