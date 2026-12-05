import { useEffect, useRef } from 'react'
import './App.css'
import {
  type Object3DEventMap,
  BoxGeometry,
  Mesh,
  MeshLambertMaterial,
} from 'three'
import { createCity } from './lib/utils'
import type { Tool } from './@types/city'
import buildingFactory from './lib/building'
import { createScene } from './lib/scene'

function App() {
  const isLeftMouseDown = useRef<boolean>(false)
  const isRightMouseDown = useRef<boolean>(false)
  const renderTarget = useRef<HTMLDivElement>(null)
  const activeTool = useRef<Tool | null>(null)
  const pauseRef = useRef<HTMLButtonElement>(null)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const city = useRef<ReturnType<typeof createCity> | null>(null)

  const useActiveTool = (object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined) => {
    if (!object || !scene.current || !city.current) return
    const { x, y } = object.userData
    const tile = city.current.data[x][y]
    const tool = activeTool.current
    if (tool === 'select') {
      scene.current.setActiveObject(object)
    } if (tool === 'bulldoze') {
      // remove existing building
      tile.building = undefined
    } else if (!tile.building) {
      // place building
      tile.building = buildingFactory[tool!]()
    }
    scene.current.update(city.current)
  }

  let lastMove = new Date()

  const onMouseDown = (e: MouseEvent) => {
    if (!scene.current) return
    if (e.button === 0) {
      const selectedObject = scene.current.getSelectedObject(e)
      useActiveTool(selectedObject)
      //  temporary remove later
      if (selectedObject && city.current) {
        const { x, y } = selectedObject.userData
        const tile = city.current.data[x][y]
        console.log(JSON.stringify(tile))
      }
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
    scene.current.initializeTerrain(city.current)
    // handle object selection
    // scene.onSelectObject = (object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>) => {
    //   const { x, y } = object.userData
    //   const tile = city.data[x][y]
    //   const tool = activeTool.current
    //   if (tool === 'bulldoze') {
    //     // remove existing building
    //     tile.building = undefined
    //   } else if (tile.building === undefined) {
    //     // place building
    //     if (tool === undefined) return
    //     tile.building = buildingFactory[tool!]()
    //   }
    //   scene.update(city)
    // }

    // update the city every second
    const interval = setInterval(() => {
      if (!scene.current || !city.current) return
      city.current.update()
      scene.current.update(city.current)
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

  const toolbar = [
    { className: 'ui-button', onClick: () => { activeTool.current = 'select' }, name: 'Select' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'residential' }, name: 'Residential' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'bulldoze' }, name: 'Bulldoze' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'commercial' }, name: 'Commercial' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'industrial' }, name: 'Industrial' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'road' }, name: 'Road' },
  ]

  return (
    <main>
      <div className='ui-toolbar'>
        <button className='ui-button' ref={pauseRef}>Pause</button>
        {toolbar.map(({ onClick, className, name }) => (
          <button key={name} onClick={onClick} className={className}>{name}</button>
        ))}
      </div>
      <div
        onContextMenu={(e) => e.preventDefault()}
        className='render-target'
        ref={renderTarget}
      />
    </main>
  )
}

export default App