import { useRef, type TouchEvent } from 'react'

export function useSwipe(onLeft: () => void, onRight: () => void, threshold = 50) {
  const startX = useRef(0)

  const onTouchStart = (e: TouchEvent) => {
    startX.current = e.touches[0].clientX
  }

  const onTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - startX.current
    if (Math.abs(dx) > threshold) {
      if (dx < 0) onLeft()
      else onRight()
    }
  }

  return { onTouchStart, onTouchEnd }
}
