import { useEffect, useRef } from 'react'
import './App.css'
import { Color, Scene, PerspectiveCamera, WebGLRenderer, BoxGeometry, Mesh, type Object3DEventMap, Vector3, AmbientLight, DirectionalLight, MeshLambertMaterial } from 'three'
import { DEG_2_GRAD, LEFT_MOUSE_BUTTON, MAX_CAMERA_ELEVATION, MAX_CAMERA_RADIUS, MIN_CAMERA_ELEVATION, MIN_CAMERA_RADIUS, PAN_SENSITIVITY, RIGHT_MOUSE_BUTTON, ROTATION_SENSITIVITY, ZOOM_SENSITIVITY } from './lib/constants'
import { getHeightBasedOnBuildingType, initializeTiles, type CityTile } from './lib/utils'

function App() {
  const isLeftMouseDown = useRef<boolean>(false)
  const isRightMouseDown = useRef<boolean>(false)
  const renderTarget = useRef<HTMLDivElement | null>(null)

  const setupCamera = (renderTarget: HTMLDivElement) => {
    const camera = new PerspectiveCamera(75, renderTarget.offsetWidth! / renderTarget.offsetHeight!, 0.1, 1000)
    let cameraRadius = (MIN_CAMERA_RADIUS + MAX_CAMERA_RADIUS) / 2
    let cameraAzimuth = 135
    let cameraElevation = 45
    let prevX = 0
    let prevY = 0
    const Y_AXIS = new Vector3(0, 1, 0)
    let cameraOrigin = new Vector3()

    const updateCameraPosition = () => {
      camera.position.x = cameraRadius * Math.sin(cameraAzimuth * DEG_2_GRAD) * Math.cos(cameraElevation * DEG_2_GRAD)
      camera.position.y = cameraRadius * Math.sin(cameraElevation * DEG_2_GRAD)
      camera.position.z = cameraRadius * Math.cos(cameraAzimuth * DEG_2_GRAD) * Math.cos(cameraElevation * DEG_2_GRAD)
      camera.position.add(cameraOrigin)
      camera.lookAt(cameraOrigin)
      // camera.updateMatrix()
      camera.updateProjectionMatrix()
    }

    updateCameraPosition()

    const onMouseUp = (event: MouseEvent) => {
      if (event.button === LEFT_MOUSE_BUTTON) {
        isLeftMouseDown.current = false
      }
      if (event.button === RIGHT_MOUSE_BUTTON) {
        isRightMouseDown.current = false
      }
    }

    const onMouseDown = (event: MouseEvent) => {
      if (event.button === LEFT_MOUSE_BUTTON) {
        isLeftMouseDown.current = true
      }
      if (event.button === RIGHT_MOUSE_BUTTON) {
        isRightMouseDown.current = true
      }
      prevX = event.clientX
      prevY = event.clientY
    }

    const onMouseMove = (event: MouseEvent) => {
      const deltaX = event.clientX - prevX
      const deltaY = event.clientY - prevY
      // handle the rotation of the object
      if (isLeftMouseDown.current) {
        cameraAzimuth += -(deltaX * ROTATION_SENSITIVITY)
        cameraElevation += ((deltaY) * ROTATION_SENSITIVITY)
        cameraElevation = Math.min(MAX_CAMERA_ELEVATION, Math.max(MIN_CAMERA_ELEVATION, cameraElevation))
        updateCameraPosition()
      }
      // handle the panning of the camera
      if (isRightMouseDown.current) {
        const forward = new Vector3(0, 0, 1).applyAxisAngle(Y_AXIS, cameraAzimuth * DEG_2_GRAD)
        const left = new Vector3(1, 0, 0).applyAxisAngle(Y_AXIS, cameraAzimuth * DEG_2_GRAD)
        cameraOrigin.add(forward.multiplyScalar(PAN_SENSITIVITY * deltaY))
        cameraOrigin.add(left.multiplyScalar(PAN_SENSITIVITY * deltaX))
        updateCameraPosition()
      }
      prevX = event.clientX
      prevY = event.clientY
    }

    const onWheelScroll = (event: WheelEvent) => {
      // handle the zoom of the camera
      cameraRadius += event.deltaY * ZOOM_SENSITIVITY
      cameraRadius = Math.min(MAX_CAMERA_RADIUS, Math.max(MIN_CAMERA_RADIUS, cameraRadius))
      updateCameraPosition()
    }

    return {
      camera,
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onWheelScroll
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

    let terrainMeshes: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[][] = []
    let buildingMeshes: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[][] = []

    const initializeTerrain = (city: CityTile) => {
      scene.clear()
      terrainMeshes = []
      buildingMeshes = []
      for (let x = 0; x < city.size; x++) {
        const col: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[] = []
        for (let y = 0; y < city.size; y++) {
          // load the mesh/3D object corresponding to the tile at {x,y}
          // add that mesh to the scene & the meshes array
          // grass geometry
          const grassGeometry = new BoxGeometry(1, 1, 1)
          const grassMaterial = new MeshLambertMaterial({ color: 0x00aa00 })
          const grassMesh = new Mesh(grassGeometry, grassMaterial)
          // grassGeometry.dispose()
          // grassMaterial.dispose()
          grassMesh.position.set(x, -0.5, y)
          scene.add(grassMesh)
          col.push(grassMesh)
        }
        terrainMeshes.push(col)
        buildingMeshes.push([...Array(city.size)])
      }
      setupLightings()
    }

    const setupLightings = () => {
      const lights = [
        new AmbientLight(0xffffff, .2),
        new DirectionalLight(0xffffff, .3),
        new DirectionalLight(0xffffff, .3),
        new DirectionalLight(0xffffff, .3),
      ]

      lights[1].position.set(0, 1, 0)
      lights[2].position.set(1, 1, 0)
      lights[3].position.set(0, 1, 1)

      scene.add(...lights)
    }

    const update = (city: CityTile) => {
      for (let x = 0; x < city.size; x++) {
        for (let y = 0; y < city.size; y++) {
          // building geometry
          const tile = city.data[x][y]
          const height = getHeightBasedOnBuildingType(tile.building)
          const buildingGeometry = new BoxGeometry(1, height, 1)
          const buildingMaterial = new MeshLambertMaterial({ color: 0x777777 })
          const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
          // buildingGeometry.dispose()
          // buildingMaterial.dispose()
          buildingMesh.position.set(x, height / 2, y)
          if (buildingMeshes[x][y]) scene.remove(buildingMeshes[x][y])
          scene.add(buildingMesh)
          buildingMeshes[x][y] = buildingMesh
        }
      }
    }

    const draw = () => renderer.render(scene, camera.camera)

    const start = () => renderer.setAnimationLoop(draw)

    const stop = () => renderer.setAnimationLoop(null)

    const onMouseUp = camera.onMouseUp

    const onMouseDown = camera.onMouseDown

    const onMouseMove = camera.onMouseMove

    const onWheelScroll = camera.onWheelScroll

    return {
      scene,
      renderer,
      start,
      stop,
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onWheelScroll,
      initializeTerrain,
      update
    }
  }

  // const createGame = (city: CityTile, scene: ReturnType<typeof createScene>) => {
  //   const game = {
  //     update() {
  //       city.update()
  //       // scene.update(city)
  //     }
  //   }
  //   setInterval(() => {
  //     game.update()
  //   }, 1000)
  // }

  useEffect(() => {
    if (!renderTarget.current) return
    const city = initializeTiles(20)
    const scene = createScene()
    scene.initializeTerrain(city)
    const interval = setInterval(() => {
      city.update()
      scene.update(city)
    }, 1000)
    scene.start()
    // add events
    scene.renderer.domElement.addEventListener('wheel', scene.onWheelScroll)
    scene.renderer.domElement.addEventListener('mousedown', scene.onMouseDown)
    scene.renderer.domElement.addEventListener('mouseup', scene.onMouseUp)
    scene.renderer.domElement.addEventListener('mousemove', scene.onMouseMove)
    // window.addEventListener('resize', onResize)

    return () => {
      scene.stop()
      scene.renderer.dispose()
      clearInterval(interval)
      // remove events
      scene.renderer.domElement.removeEventListener('wheel', scene.onWheelScroll)
      scene.renderer.domElement.removeEventListener('mousedown', scene.onMouseDown)
      scene.renderer.domElement.removeEventListener('mouseup', scene.onMouseUp)
      scene.renderer.domElement.removeEventListener('mousemove', scene.onMouseMove)
      scene.renderer.domElement.remove()
      // window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <>
      <div
        onContextMenu={(e) => e.preventDefault()}
        className='render-target'
        ref={renderTarget}
      />
    </>
  )
}

export default App