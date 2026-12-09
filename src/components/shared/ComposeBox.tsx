import type { SubmitEvent } from 'react'
import { SendIcon } from '@/components/icons'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Spinner from '@/components/ui/Spinner'

interface ComposeUser {
  name: string
  avatarUrl?: string | null
}

interface ComposeBoxProps {
  user: ComposeUser
  placeholder: string
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  submitLabel: 'Post' | 'Comment'
  minLength?: number
  isSubmitting?: boolean
}

export function ComposeBox({
  user,
  placeholder,
  value,
  onChange,
  onSubmit,
  submitLabel,
  minLength = 5,
  isSubmitting = false,
}: ComposeBoxProps) {
  const length = value.trim().length
  const canSubmit = length >= minLength && !isSubmitting
  const showHint = length > 0 && length < minLength

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (canSubmit) onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <Avatar name={user.name} src={user.avatarUrl ?? undefined} />
        <Input
          multiline
          bordered={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="resize-none bg-transparent shadow-none"
        />
      </div>

      <div className="border-t border-border" />

      <div className="flex items-center justify-between gap-3">
        {showHint ? (
          <p className="text-xs text-content-muted">At least {minLength} characters</p>
        ) : (
          <span />
        )}
        <Button
          type="submit"
          disabled={!canSubmit}
          icon={isSubmitting ? <Spinner /> : <SendIcon />}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

export default ComposeBox
