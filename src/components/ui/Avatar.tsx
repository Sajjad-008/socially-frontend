import { useState } from 'react'

type AvatarProps = {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const sizeClasses = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-lg',
  lg: 'h-16 w-16 text-3xl',
  xl: 'h-24 w-24 text-5xl',
}

function Avatar({ name, src, size = 'md' }: AvatarProps) {
  const [imageError, setImageError] = useState(false)

  const initial = name.trim().charAt(0).toUpperCase() || '?'

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-avatar font-semibold text-avatar-foreground ${sizeClasses[size]}`}
      role="img"
      aria-label={`${name} avatar`}
    >
      {src && !imageError ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        initial
      )}
    </div>
  )
}

export default Avatar
