import { useEffect, useRef } from 'react'
import { useMedia } from './prefs'

/** A soft ring that trails the pointer. The pointer itself stays visible and exact. */
export default function Cursor() {
  const ok = useMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ok) return
    const el = ref.current!
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false
    const tick = () => {
      x += (tx - x) * 0.2
      y += (ty - y) * 0.2
      el.style.transform = `translate(${x}px,${y}px)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      if (!shown) { x = tx; y = ty; shown = true; el.style.opacity = '1' }
      el.classList.toggle('over', !!(e.target as Element).closest?.('a,button'))
      raf ||= requestAnimationFrame(tick)
    }
    const out = () => { shown = false; el.style.opacity = '0' }
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out) }
  }, [ok])
  return ok ? <div ref={ref} className="ring" aria-hidden><i /></div> : null
}
