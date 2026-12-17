import type { SyntheticEvent } from 'react'

// Shared image fallback so a broken remote photo never leaves an empty/broken card.
export function onImageError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied) return
  img.dataset.fallbackApplied = 'true'
  img.onerror = null
  img.src = '/fallback-aircraft.svg'
}
