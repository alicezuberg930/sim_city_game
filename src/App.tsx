import { useEffect, useRef, useState } from 'react'
import type { Scene, WebGLRenderer } from 'three'
import { Game } from './game'
import type { SimObject } from './sim/simObject'
import { Button } from './components/ui/button'
import { PerformanceMonitor } from './components/performance-monitor'
import { Cable, Factory, House, MousePointerClick, Pause, Play, Road, Shredder, Store, Zap } from 'lucide-react'
import { CityInfoPanel } from './components/city-info-panel'
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip'

const toolbar = [
  { tool: 'select', name: 'Select', icon: <MousePointerClick /> },
  { tool: 'residential', name: 'Residential', icon: <House /> },
  { tool: 'bulldoze', name: 'Bulldoze', icon: <Shredder /> },
  { tool: 'commercial', name: 'Commercial', icon: <Store /> },
  { tool: 'industrial', name: 'Industrial', icon: <Factory /> },
  { tool: 'road', name: 'Road', icon: <Road /> },
  { tool: 'power-plant', name: 'Power Plant', icon: <Zap /> },
  { tool: 'power-line', name: 'Power Line', icon: <Cable /> },
] as const

function App() {
  const [renderer, setRenderer] = useState<WebGLRenderer | null>(null)
  const [gameScene, setGameScene] = useState<Scene | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [population, setPopulation] = useState(0)
  const [selectedTileHTML, setSelectedTileHTML] = useState<string | null>(null)
  const renderTarget = useRef<HTMLDivElement>(null)
  const game = useRef<Game | null>(null)

  const pause = () => {
    if (!game.current) return
    game.current.isPaused = !game.current.isPaused
    setIsPaused(game.current.isPaused)
  }

  useEffect(() => {
    const target = renderTarget.current
    if (!target) return

    const instance = new Game(
      target,
      (city) => setPopulation(city.population),
      (object: SimObject | null) => {
        if (object && 'toHTML' in object && typeof object.toHTML === 'function') {
          setSelectedTileHTML(object.toHTML())
        } else {
          setSelectedTileHTML(null)
        }
      },
    )
    game.current = instance
    setRenderer(instance.renderer)
    setGameScene(instance.scene)

    return () => {
      instance.dispose()
      game.current = null
      setRenderer(null)
      setGameScene(null)
    }
  }, [])

  return (
    <main className="font-mono">
      {/* Toolbar */}
      <div className='bottom-0 left-0 fixed z-50 flex gap-2 p-2 rounded-md bg-white/50 shadow-lg backdrop-blur'>
        <Button className='ui-button' onClick={pause}>
          {isPaused ? <Play /> : <Pause />}
        </Button>
        {toolbar.map(({ tool, name, icon }) => (
          <Tooltip key={name}>
            <TooltipTrigger render={
              <Button onClick={() => {
                const instance = game.current
                if (instance) instance.activeToolId = tool
              }}>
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
      <PerformanceMonitor renderer={renderer} scene={gameScene} />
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
