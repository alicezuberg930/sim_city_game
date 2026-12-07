import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type Object3DEventMap,
  type WebGLRenderer,
  BoxGeometry,
  Mesh,
  MeshLambertMaterial,
} from 'three'
import { createCity } from '@/lib/city'
import type { Tool } from './@types'
import buildingFactory from '@/lib/building'
import { createScene } from '@/lib/scene'
import { Button } from './components/ui/button'
import { PerformanceMonitor } from './components/performance-monitor'
import { Factory, House, MousePointerClick, Pause, Play, Road, Shredder, Store } from 'lucide-react'
import { CityInfoPanel } from './components/city-info-panel'
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip'

function App() {
  // states
  const [renderer, setRenderer] = useState<WebGLRenderer | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [population, setPopulation] = useState(0)
  const [selectedTileHTML, setSelectedTileHTML] = useState<string | null>(null)
  // refs
  const isLeftMouseDown = useRef<boolean>(false)
  const isRightMouseDown = useRef<boolean>(false)
  const renderTarget = useRef<HTMLDivElement>(null)
  const activeTool = useRef<Tool | null>(null)
  const pauseRef = useRef<HTMLButtonElement>(null)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const city = useRef<ReturnType<typeof createCity> | null>(null)

  const pause = () => {
    if (!scene.current) return
    if (isPaused) {
      scene.current.start()
      setIsPaused(false)
    } else {
      scene.current.stop()
      setIsPaused(true)
    }
  }

  const useActiveTool = (object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined) => {
    if (!object || !scene.current || !city.current) return
    const { x, y } = object.userData
    const tile = city.current.tiles[x]?.[y]
    const tool = activeTool.current
    if (tool === 'select') {
      scene.current.setActiveObject(object)
      setSelectedTileHTML(tile?.toHTML() ?? null)
    } else if (tool === 'bulldoze') {
      // remove existing building
      if (tile) tile.removeBuilding()
    } else {
      // place building only if there is no existing building and a tool is selected
      if (!tool || tile?.building) return
      tile.placeBuilding(buildingFactory[tool](x, y))
    }
    scene.current.update(city.current)
  }

  let lastMove = new Date()

  const onMouseDown = (e: MouseEvent) => {
    if (!scene.current) return
    // if the left mouse button is clicked, use the active tool on the selected object
    if (e.button === 0) {
      const selectedObject = scene.current.getSelectedObject(e)
      useActiveTool(selectedObject)
    }
    // if the right mouse button is clicked, move the camera
    if (e.button === 2) {
      scene.current.cameraManager.onMouseDown(e)
    }
  }

  const onMouseMove = (e: MouseEvent) => {
    if (!scene.current) return
    // throttle the event handler so it doesn't kill the browser
    if (Date.now() - lastMove.getTime() < (1 / 60.0)) return
    lastMove = new Date()
    // get the object under the mouse cursor
    const hoverObject = scene.current.getSelectedObject(e)
    scene.current.setHighlightedObject(hoverObject)
    // if the left mouse button is down, use the active tool on the selected object
    if (hoverObject && e.buttons & 1) {
      useActiveTool(hoverObject)
    }
    scene.current.cameraManager.onMouseMove(e)
  }

  useEffect(() => {
    if (!renderTarget.current) return
    // create a city and a scene, and initialize the terrain
    city.current = createCity(40)
    scene.current = createScene(renderTarget, isLeftMouseDown, isRightMouseDown)
    setRenderer(scene.current.renderer)
    scene.current.initializeTerrain(city.current)

    // update the city every second
    const interval = setInterval(() => {
      if (!scene.current || !city.current) return
      city.current.update()
      scene.current.update(city.current)
      setPopulation(city.current.getPopulation())
    }, 1000)

    scene.current.start()
    // add events
    scene.current.renderer.domElement.addEventListener('wheel', scene.current.cameraManager.onWheelScroll, false)
    scene.current.renderer.domElement.addEventListener('mousedown', onMouseDown, false)
    scene.current.renderer.domElement.addEventListener('mouseup', scene.current.cameraManager.onMouseUp, false)
    scene.current.renderer.domElement.addEventListener('mousemove', onMouseMove, false)
    window.addEventListener('resize', scene.current.onResize, false)
    document.addEventListener('contextmenu', (e) => e.preventDefault(), false) // prevent context menu from popping up

    return () => {
      if (!scene.current || !city.current) return
      scene.current.stop()
      scene.current.renderer.dispose()
      setRenderer(null)
      clearInterval(interval)
      // remove events
      scene.current.renderer.domElement.removeEventListener('wheel', scene.current.cameraManager.onWheelScroll, false)
      scene.current.renderer.domElement.removeEventListener('mousedown', onMouseDown, false)
      scene.current.renderer.domElement.removeEventListener('mouseup', scene.current.cameraManager.onMouseUp, false)
      scene.current.renderer.domElement.removeEventListener('mousemove', onMouseMove, false)
      scene.current.renderer.domElement.remove()
      window.removeEventListener('resize', scene.current.onResize, false)
      document.removeEventListener('contextmenu', (e) => e.preventDefault(), false)
    }
  }, [])

  const toolbar = useMemo(() => [
    { onClick: () => { activeTool.current = 'select' }, name: 'Select', icon: <MousePointerClick /> },
    { onClick: () => { activeTool.current = 'residential' }, name: 'Residential', icon: <House /> },
    { onClick: () => { activeTool.current = 'bulldoze' }, name: 'Bulldoze', icon: <Shredder /> },
    { onClick: () => { activeTool.current = 'commercial' }, name: 'Commercial', icon: <Store /> },
    { onClick: () => { activeTool.current = 'industrial' }, name: 'Industrial', icon: <Factory /> },
    { onClick: () => { activeTool.current = 'road' }, name: 'Road', icon: <Road /> },
  ], [])

  return (
    <main className="font-mono">
      {/* Toolbar */}
      <div className='bottom-0 left-0 fixed z-50 flex gap-2 p-2 rounded-md bg-white/50 shadow-lg backdrop-blur'>
        <Button className='ui-button' ref={pauseRef} onClick={pause}>
          {isPaused ? <Play /> : <Pause />}
        </Button>
        {toolbar.map(({ onClick, name, icon }) => (
          <Tooltip>
            <TooltipTrigger render={
              <Button key={name} onClick={onClick}>
                {icon}
              </Button>
            }
            />
            <TooltipContent>
              <span>{name}</span>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      {/* Main game renderer */}
      <div
        onContextMenu={(e) => e.preventDefault()}
        className='w-full h-screen'
        ref={renderTarget}
        aria-label="Game Renderer"
      />
      {/* Performance Monitor */}
      <PerformanceMonitor renderer={renderer} scene={scene.current?.scene ?? null} />
      {/* City Info Panel */}
      <CityInfoPanel population={population} />
      {/* Info Overlay when clicking on a tile */}
      <div aria-label="info-overlay" className="absolute right-0 bottom-0 z-50 min-w-44 max-h-1/2 overflow-y-auto rounded-md border border-white/10 bg-gray-950/85 p-3 text-xs text-white shadow-lg backdrop-blur">
        <div aria-label="info-overlay-details" dangerouslySetInnerHTML={{ __html: selectedTileHTML ?? '<p>No tile selected</p>' }} />
      </div>
    </main >
  )
}

export default App
