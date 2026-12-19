import { useState } from 'react'
import { coverUrl } from '../api/client'

export default function Cover({ book, className = '' }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={`aspect-[3/4] overflow-hidden rounded bg-line/50 ${className}`}>
      {failed ? (
        <div className="flex h-full items-center justify-center p-3 text-center font-serif text-sm text-muted">
          {book.title}
        </div>
      ) : (
        <img
          src={coverUrl(book.id, book.updated_at)}
          alt={`Sampul ${book.title}`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
