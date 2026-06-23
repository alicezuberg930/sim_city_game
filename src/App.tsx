import { useEffect, useRef, useState } from 'react'
import './App.css'
import { Color, Scene, PerspectiveCamera, WebGLRenderer, BoxGeometry, MeshBasicMaterial, Mesh, type Object3DEventMap } from 'three'

function App() {
  const isMouseDownRef = useRef<boolean>(false)
  const renderTarget = useRef<HTMLDivElement | null>(null)

  const setupCamera = (renderTarget: HTMLDivElement) => {
    const camera = new PerspectiveCamera(75, renderTarget.offsetWidth! / renderTarget.offsetHeight!, 0.1, 1000)
    // camera.position.z = 2
    const cameraRadius = 4
    let cameraAzimuth = 0
    let cameraElevation = 0
    let prevX = 0
    let prevY = 0
    const updateCameraPosition = () => {
      camera.position.x = cameraRadius * Math.sin(cameraAzimuth * Math.PI / 180) * Math.cos(cameraElevation * Math.PI / 180)
      camera.position.y = cameraRadius * Math.sin(cameraElevation * Math.PI / 180)
      camera.position.z = cameraRadius * Math.cos(cameraAzimuth * Math.PI / 180) * Math.cos(cameraElevation * Math.PI / 180)
      camera.lookAt(0, 0, 0)
      // camera.updateMatrix()
      camera.updateProjectionMatrix()
    }

    const onMouseUp = () => {
      isMouseDownRef.current = false
    }

    const onMouseDown = (event: MouseEvent) => {
      isMouseDownRef.current = true
      prevX = event.clientX
      prevY = event.clientY
    }

    const onMouseMove = (event: MouseEvent) => {
      if (isMouseDownRef.current) {
        cameraAzimuth += -((event.clientX - prevX) * .5)
        cameraElevation += ((event.clientY - prevY) * .5)
        cameraElevation = Math.min(90, Math.max(0, cameraElevation))
        updateCameraPosition()
      }
      prevX = event.clientX
      prevY = event.clientY
    }

    return {
      camera,
      onMouseDown,
      onMouseMove,
      onMouseUp
    }
  }

  const createScene = () => {
    const scene = new Scene()
    scene.background = new Color(0x777777)

    const camera = setupCamera(renderTarget.current!)

    const renderer = new WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(renderTarget.current!.offsetWidth!, renderTarget.current!.offsetHeight!)
    renderTarget.current!.appendChild(renderer.domElement)

    const geometry = new BoxGeometry(1, 1, 1)
    const material = new MeshBasicMaterial({ color: 0xff0000 })
    const mesh = new Mesh(geometry, material)
    scene.add(mesh)

    const draw = () => {
      renderer.render(scene, camera.camera)
    }

    const start = () => {
      renderer.setAnimationLoop(draw)
    }

    const stop = () => {
      renderer.setAnimationLoop(null)
    }

    const onMouseUp = camera.onMouseUp

    const onMouseDown = camera.onMouseDown

    const onMouseMove = camera.onMouseMove

    return {
      scene,
      renderer,
      start,
      stop,
      onMouseDown,
      onMouseMove,
      onMouseUp
    }
  }



  useEffect(() => {
    if (!renderTarget.current) return
    const scene = createScene()

    scene.start()

    // window.addEventListener('resize', onResize)
    scene.renderer.domElement.addEventListener('mousedown', scene.onMouseDown)
    scene.renderer.domElement.addEventListener('mouseup', scene.onMouseUp)
    scene.renderer.domElement.addEventListener('mousemove', scene.onMouseMove)

    return () => {
      scene.stop()
      scene.renderer.dispose()
      // scene.geometry.dispose()
      // scene.material.dispose()
      scene.renderer.domElement.removeEventListener('mousedown', scene.onMouseDown)
      scene.renderer.domElement.removeEventListener('mouseup', scene.onMouseUp)
      scene.renderer.domElement.removeEventListener('mousemove', scene.onMouseMove)
      scene.renderer.domElement.remove()
      // window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <>
      <div className='render-target' ref={renderTarget}></div >
    </>
  )
}

export default App