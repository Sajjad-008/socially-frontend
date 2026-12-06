import { z } from 'zod'

export const editProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  bio: z.string().trim(),
  location: z.string().trim(),
  website: z
    .string()
    .trim()
    .refine((value) => value === '' || /^https?:\/\/\S+\.\S+/.test(value), {
      message: 'Enter a valid URL (https://...).',
    }),
})

export type EditProfileFormValues = z.infer<typeof editProfileSchema>
