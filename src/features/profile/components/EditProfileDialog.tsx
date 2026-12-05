import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Dialog from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import {
  editProfileSchema,
  type EditProfileFormValues,
} from '@/schemas/profile'
import type { User } from '@/types'
import type { UpdateProfileInput } from '@/services/usersService'

interface EditProfileDialogProps {
  open: boolean
  onClose: () => void
  user: User
  onSave: (data: UpdateProfileInput) => Promise<void>
  isSaving: boolean
}

export default function EditProfileDialog({
  open,
  onClose,
  user,
  onSave,
  isSaving,
}: EditProfileDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: user.name,
      bio: user.bio ?? '',
      location: user.location ?? '',
      website: user.website ?? '',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        name: user.name,
        bio: user.bio ?? '',
        location: user.location ?? '',
        website: user.website ?? '',
      })
    }
  }, [open, user, reset])

  const handleSave = async (values: EditProfileFormValues) => {
    try {
      await onSave({
        name: values.name,
        bio: values.bio || undefined,
        location: values.location || undefined,
        website: values.website || undefined,
      })

      onClose()
    } catch {
      setError('root', {
        message: 'Unable to save your profile. Please try again.',
      })
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit Profile"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>

          <Button
            variant="primary"
            type="submit"
            form="edit-profile-form"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <form
        id="edit-profile-form"
        onSubmit={handleSubmit(handleSave)}
        className="flex flex-col gap-4"
      >
        <Input
          label="Name"
          placeholder="Enter your name"
          {...register('name')}
          error={errors.name?.message}
        />

        <Input
          label="Bio"
          placeholder="Enter your bio"
          multiline
          {...register('bio')}
          error={errors.bio?.message}
        />

        <Input
          label="Location"
          placeholder="Where you are at"
          {...register('location')}
          error={errors.location?.message}
        />

        <Input
          label="Website"
          placeholder="Your personal website"
          {...register('website')}
          error={errors.website?.message}
        />

        {errors.root?.message && (
          <p className="text-sm text-red-500">{errors.root.message}</p>
        )}
      </form>
    </Dialog>
  )
}