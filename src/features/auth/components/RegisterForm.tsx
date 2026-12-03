import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PasswordInput from '@/components/ui/PasswordInput'
import { registerSchema } from '@/schemas/auth'
import { ApiError } from '@/api/ApiError'
import { useRegisterMutation } from '@/queries/auth'

type RegisterFormValues = z.output<typeof registerSchema>

interface RegisterFormProps {
  onSuccess: () => void
}

export default function RegisterForm({ onSuccess }: RegisterFormProps) {
  const registerMutation = useRegisterMutation()
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<z.input<typeof registerSchema>, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (values: RegisterFormValues) => {
    clearErrors('root.server')

    try {
      await registerMutation.mutateAsync(values)
      onSuccess()
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? error.fieldErrors : {}
      let hasFieldErrors = false

      if (fieldErrors.name) {
        setError('name', { type: 'server', message: fieldErrors.name })
        hasFieldErrors = true
      }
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
            error instanceof Error
              ? error.message
              : 'Unable to create your account.',
        })
      }
    }
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => clearErrors('root.server')}
      noValidate
    >
      <Input
        label="Name"
        type="text"
        autoComplete="name"
        placeholder="Enter your name"
        {...register('name')}
        error={errors.name?.message}
        required
      />

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="m@example.com"
        {...register('email')}
        error={errors.email?.message}
        required
      />

      <PasswordInput
        label="Password"
        autoComplete="new-password"
        placeholder="Enter your password"
        {...register('password')}
        error={errors.password?.message}
        required
      />

      {errors.root?.server?.message && (
        <p className="text-sm text-danger" role="alert">
          {errors.root.server.message}
        </p>
      )}
      <Button
        type="submit"
        className="mt-1 w-full"
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending ? 'Creating account...' : 'Create Account'}
      </Button>
    </form>
  )
}
