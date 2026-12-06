import { ChatIcon, HeartIcon, UserIcon } from '@/components/icons'
import Avatar from '@/components/ui/Avatar'
import type { Notification } from '@/types'
import formatRelativeTime from '@/utils/formatRelativeTime'
import { Link } from 'react-router-dom'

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
          {type === 'follow' && <UserIcon size={16} className="shrink-0 text-brand" />}
          <span className="min-w-0">
            <Link
              to={`/profile/${actor.username}`}
              className="group min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content-muted font-bold"
            >
              <span className={'truncate text-content group-hover:underline'}>
                {actorName}
              </span>
            </Link>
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
