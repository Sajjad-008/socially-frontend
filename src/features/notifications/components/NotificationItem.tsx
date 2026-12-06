import { ChatIcon, HeartIcon } from '@/components/icons'
import Avatar from '@/components/ui/Avatar'
import type { Notification } from '@/types'
import formatRelativeTime from '@/utils/formatRelativeTime'

function FollowIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M19 8v6M22 11h-6" />
    </svg>
  )
}

const MESSAGES = {
  like: ' liked your post',
  comment: ' commented on your post',
  follow: ' started following you',
} as const

type NotificationItemProps = {
  notification: Notification
}

export default function NotificationItem({ notification }: NotificationItemProps) {
  const { type, actor, postText, commentText, createdAt, read } = notification

  const actorName = actor.name || actor.username

  return (
    <div
      className={`flex items-start gap-4 border-b border-border p-4 last:border-b-0 ${
        read ? '' : 'bg-btn-tertiary/40'
      }`}
    >
      <Avatar size="sm" src={actor.avatarUrl} name={actorName} />

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-content">
          {type === 'comment' && <ChatIcon size={16} className="shrink-0 text-brand" />}
          {type === 'like' && <HeartIcon size={16} className="shrink-0 text-danger" />}
          {type === 'follow' && <FollowIcon size={16} className="shrink-0 text-brand" />}
          <span className="min-w-0">
            <span className="font-semibold">{actorName}</span>
            {MESSAGES[type]}
          </span>
          {!read && (
            <span
              className="ml-auto size-2 shrink-0 rounded-full bg-brand"
              aria-label="Unread"
            />
          )}
        </div>

        {type !== 'follow' && (
          <div className="line-clamp-2 rounded-md bg-btn-tertiary/40 p-2 text-sm text-content-muted">
            {postText ?? <span className="italic">This post was deleted</span>}
          </div>
        )}

        {type === 'comment' && commentText && (
          <div className="rounded-md bg-btn-tertiary p-2 text-sm text-content">
            {commentText}
          </div>
        )}

        <div className="text-xs text-content-muted">{formatRelativeTime(createdAt)}</div>
      </div>
    </div>
  )
}
