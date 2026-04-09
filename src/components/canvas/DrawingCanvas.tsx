'use client'
import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react'

export interface CanvasHandle {
  clear: () => void
  undo: () => void
  getDataURL: () => string
  drawGhost: (text: string) => void
  hideGhost: () => void
}

interface Props {
  strokeColor: string
  strokeWidth: number
  ghostText?: string
  showGhost: boolean
  onStrokeEnd?: () => void
}

export const DrawingCanvas = forwardRef<CanvasHandle, Props>(function DrawingCanvas(
  { strokeColor, strokeWidth, ghostText, showGhost, onStrokeEnd },
  ref
) {
  const drawRef = useRef<HTMLCanvasElement>(null)
  const ghostRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const strokesRef = useRef<ImageData[]>([])
  const isDrawing = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const [hasContent, setHasContent] = useState(false)
  const colorRef = useRef(strokeColor)
  const widthRef = useRef(strokeWidth)

  useEffect(() => { colorRef.current = strokeColor }, [strokeColor])
  useEffect(() => { widthRef.current = strokeWidth }, [strokeWidth])

  // Resize canvas to fill wrapper
  const resize = useCallback(() => {
    const wrap = wrapRef.current
    const dc = drawRef.current
    const gc = ghostRef.current
    if (!wrap || !dc || !gc) return
    const w = wrap.clientWidth
    const h = wrap.clientHeight

    // Preserve draw content
    let saved: ImageData | null = null
    const ctx = dc.getContext('2d')
    if (ctx && dc.width > 0 && dc.height > 0) {
      try { saved = ctx.getImageData(0, 0, dc.width, dc.height) } catch { saved = null }
    }

    dc.width = gc.width = w
    dc.height = gc.height = h

    if (saved && ctx) {
      try { ctx.putImageData(saved, 0, 0) } catch { /* ignore */ }
    }
  }, [])

  useEffect(() => {
    resize()
    const ro = new ResizeObserver(resize)
    if (wrapRef.current) ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [resize])

  // Ghost overlay
  const drawGhostFn = useCallback((text: string) => {
    const gc = ghostRef.current
    if (!gc) return
    const gctx = gc.getContext('2d')
    if (!gctx) return
    gctx.clearRect(0, 0, gc.width, gc.height)
    const size = Math.min(gc.height * 0.7, gc.width * 0.55)
    gctx.save()
    gctx.font = `900 ${size}px 'Noto Sans Arabic', serif`
    gctx.fillStyle = 'rgba(193,96,58,0.13)'
    gctx.textAlign = 'center'
    gctx.textBaseline = 'middle'
    gctx.fillText(text, gc.width / 2, gc.height / 2)
    gctx.restore()
  }, [])

  const hideGhostFn = useCallback(() => {
    const gc = ghostRef.current
    if (!gc) return
    ghostRef.current!.getContext('2d')?.clearRect(0, 0, gc.width, gc.height)
  }, [])

  useEffect(() => {
    if (showGhost && ghostText) drawGhostFn(ghostText)
    else hideGhostFn()
  }, [showGhost, ghostText, drawGhostFn, hideGhostFn])

  // Expose handle
  useImperativeHandle(ref, () => ({
    clear() {
      const dc = drawRef.current
      if (!dc) return
      dc.getContext('2d')?.clearRect(0, 0, dc.width, dc.height)
      strokesRef.current = []
      setHasContent(false)
    },
    undo() {
      const dc = drawRef.current
      const ctx = dc?.getContext('2d')
      if (!dc || !ctx) return
      strokesRef.current.pop()
      ctx.clearRect(0, 0, dc.width, dc.height)
      const last = strokesRef.current[strokesRef.current.length - 1]
      if (last) ctx.putImageData(last, 0, 0)
      setHasContent(strokesRef.current.length > 0)
    },
    getDataURL() {
      const dc = drawRef.current
      if (!dc) return ''
      // Merge on temp canvas with sand bg
      const tmp = document.createElement('canvas')
      tmp.width = dc.width; tmp.height = dc.height
      const tctx = tmp.getContext('2d')!
      tctx.fillStyle = '#F5EDD8'
      tctx.fillRect(0, 0, tmp.width, tmp.height)
      if (showGhost && ghostRef.current) tctx.drawImage(ghostRef.current, 0, 0)
      tctx.drawImage(dc, 0, 0)
      return tmp.toDataURL('image/png')
    },
    drawGhost: drawGhostFn,
    hideGhost: hideGhostFn,
  }), [showGhost, drawGhostFn, hideGhostFn])

  // Pointer handlers
  function getPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const dc = drawRef.current!
    const rect = dc.getBoundingClientRect()
    const sx = dc.width / rect.width
    const sy = dc.height / rect.height
    return {
      x: (e.clientX - rect.left) * sx,
      y: (e.clientY - rect.top) * sy,
      pressure: e.pressure || 0.5,
    }
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault()
    ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
    isDrawing.current = true
    const { x, y } = getPos(e)
    lastPos.current = { x, y }
    const dc = drawRef.current!
    const ctx = dc.getContext('2d')!
    // Snapshot before stroke
    strokesRef.current.push(ctx.getImageData(0, 0, dc.width, dc.height))
    if (strokesRef.current.length > 60) strokesRef.current.shift()
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current) return
    e.preventDefault()
    const { x, y, pressure } = getPos(e)
    const ctx = drawRef.current!.getContext('2d')!
    ctx.lineWidth = widthRef.current * (0.5 + pressure * 1.5)
    ctx.strokeStyle = colorRef.current
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    lastPos.current = { x, y }
    setHasContent(true)
  }

  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current) return
    e.preventDefault()
    isDrawing.current = false
    onStrokeEnd?.()
  }

  return (
    <div ref={wrapRef} className="relative w-full h-full rounded-xl overflow-hidden"
      style={{ background: '#F5EDD8', minHeight: 320 }}>
      <canvas ref={ghostRef}
        className="absolute inset-0 w-full h-full pointer-events-none" />
      <canvas ref={drawRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="absolute inset-0 w-full h-full" />
      {!hasContent && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-navy/25 text-sm italic select-none">Píš sem · اكتب هنا</span>
        </div>
      )}
    </div>
  )
})
