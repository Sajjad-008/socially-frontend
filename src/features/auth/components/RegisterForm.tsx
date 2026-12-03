import { useState, type FormEvent } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PasswordInput from '@/components/ui/PasswordInput'
import { registerSchema } from '@/schemas/auth'
import { z } from 'zod'
import { ApiError } from '@/api/ApiError'
import { useRegisterMutation } from '@/queries/auth'

type RegisterFormValues = z.infer<typeof registerSchema>
type AuthValidationErrors = Partial<Record<keyof RegisterFormValues, string>>

const initialValues: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
}

interface RegisterFormProps {
  onSuccess: () => void
}

export default function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<AuthValidationErrors>({})
  const [submitError, setSubmitError] = useState('')
  const registerMutation = useRegisterMutation()

  const updateField = (field: keyof RegisterFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setSubmitError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (registerMutation.isPending) return

    const validation = registerSchema.safeParse(values)
    setSubmitError('')

    if (!validation.success) {
      const validationErrors: AuthValidationErrors = {}
      for (const issue of validation.error.issues) {
        const field = issue.path[0]
        if (
          (field === 'name' || field === 'email' || field === 'password') &&
          !validationErrors[field]
        ) {
          validationErrors[field] = issue.message
        }
      }
      setErrors(validationErrors)
      return
    }

    setErrors({})

    try {
      await registerMutation.mutateAsync(validation.data)
      setValues(initialValues)
      onSuccess()
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({
          name: error.fieldErrors.name,
          email: error.fieldErrors.email,
          password: error.fieldErrors.password,
        })
        if (Object.keys(error.fieldErrors).length > 0) {
          setSubmitError('')
          return
        }
      }
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to create your account.',
      )
    }
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      <Input
        label="Name"
        name="name"
        type="text"
        autoComplete="name"
        placeholder="Enter your name"
        value={values.name}
        onChange={(event) => updateField('name', event.target.value)}
        error={errors.name}
        required
      />

      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="m@example.com"
        value={values.email}
        onChange={(event) => updateField('email', event.target.value)}
        error={errors.email}
        required
      />

      <PasswordInput
        label="Password"
        name="password"
        autoComplete="new-password"
        placeholder="Enter your password"
        value={values.password}
        onChange={(event) => updateField('password', event.target.value)}
        error={errors.password}
        required
      />

      {submitError && (
        <p className="text-sm text-danger" role="alert">
          {submitError}
        </p>
      )}
      <Button type="submit" className="mt-1 w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Creating account...' : 'Create Account'}
      </Button>
    </form>
  )
}
