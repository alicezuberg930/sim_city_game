import { useEffect, useRef } from 'react'
import './App.css'
import {
  type Object3DEventMap,
  Color,
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  BoxGeometry,
  Mesh,
  Vector3,
  AmbientLight,
  DirectionalLight,
  Object3D,
  Raycaster,
  Vector2,
  MeshLambertMaterial,
  PCFSoftShadowMap,
  CameraHelper
} from 'three'
import { DEG_2_GRAD, LEFT_MOUSE_BUTTON, MAX_CAMERA_ELEVATION, MAX_CAMERA_RADIUS, MIN_CAMERA_ELEVATION, MIN_CAMERA_RADIUS, PAN_SENSITIVITY, RIGHT_MOUSE_BUTTON, ROTATION_SENSITIVITY, ZOOM_SENSITIVITY } from './lib/constants'
import { initializeTiles, type City } from './lib/utils'
import { createAssetInstance, terrainAssets } from './lib/assets'
import type { Tool } from './@types/city'
import buildingFactory from './lib/building'

function App() {
  const isLeftMouseDown = useRef<boolean>(false)
  const isRightMouseDown = useRef<boolean>(false)
  const renderTarget = useRef<HTMLDivElement | null>(null)
  const activeTool = useRef<Tool | null>(null)

  const setupCamera = (renderTarget: HTMLDivElement) => {
    const camera = new PerspectiveCamera(75, renderTarget.offsetWidth! / renderTarget.offsetHeight!, 0.1, 1000)
    let cameraRadius = (MIN_CAMERA_RADIUS + MAX_CAMERA_RADIUS) / 2
    let cameraAzimuth = 135
    let cameraElevation = 45
    let prevX = 0
    let prevY = 0
    const Y_AXIS = new Vector3(0, 1, 0)
    const cameraOrigin = new Vector3()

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
    renderer.setSize(renderTarget.current!.offsetWidth!, renderTarget.current!.offsetHeight!)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    renderTarget.current!.appendChild(renderer.domElement)

    const raycaster = new Raycaster()
    const mouse = new Vector2()
    let selectedObject: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined = undefined

    let terrainMeshes: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[][] = []
    let buildingMeshes: (Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | Mesh<BoxGeometry, MeshLambertMaterial[], Object3DEventMap> | undefined)[][] = []

    const initializeTerrain = (city: City) => {
      scene.clear()
      terrainMeshes = []
      buildingMeshes = []
      for (let x = 0; x < city.size; x++) {
        const col: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[] = []
        for (let y = 0; y < city.size; y++) {
          const terrainId = city.data[x][y].terrainId
          // load the mesh/3D object corresponding to the tile at {x,y}
          // add that mesh to the scene & the meshes array
          // grass geometry
          const grassMesh = terrainAssets[terrainId](x, y)
          scene.add(grassMesh)
          col.push(grassMesh)
        }
        terrainMeshes.push(col)
        buildingMeshes.push([...Array(city.size)])
      }
      setupLightings(city.size)
    }

    const setupLightings = (mapSize: number) => {
      const center = (mapSize - 1) / 2
      // A diagonal view needs extra shadow-camera width to cover the map's corners.
      const shadowHalfSize = (mapSize * Math.SQRT2) / 2
      const sun = new DirectionalLight(0xffffff, 1)
      sun.position.set(center + mapSize, mapSize, center + mapSize)
      sun.target.position.set(center, 0, center)
      sun.castShadow = true
      sun.shadow.camera.left = -shadowHalfSize
      sun.shadow.camera.right = shadowHalfSize
      sun.shadow.camera.top = shadowHalfSize
      sun.shadow.camera.bottom = -shadowHalfSize
      sun.shadow.mapSize.width = 1024
      sun.shadow.mapSize.height = 1024
      sun.shadow.camera.near = 0.5
      sun.shadow.camera.far = mapSize * 3
      sun.shadow.camera.updateProjectionMatrix()
      scene.add(sun, sun.target)
      scene.add(new AmbientLight(0xffffff, 0.3))
      const helper = new CameraHelper(sun.shadow.camera)
      scene.add(helper)
    }

    const update = (city: City) => {
      for (let x = 0; x < city.size; x++) {
        for (let y = 0; y < city.size; y++) {
          const existingBuildingMesh = buildingMeshes[x][y]
          const tile = city.data[x][y]
          if (existingBuildingMesh && !tile.building) {
            scene.remove(buildingMeshes[x][y] as Object3D<Object3DEventMap>)
            buildingMeshes[x][y] = undefined
          }

          if (tile.building && tile.building.isUpdated) {
            scene.remove(existingBuildingMesh as Object3D<Object3DEventMap>)
            buildingMeshes[x][y] = createAssetInstance(tile.building.id, x, y, tile.building)
            // buildingMeshes[x][y]!.castShadow = true
            // buildingMeshes[x][y]!.receiveShadow = true
            scene.add(buildingMeshes[x][y] as Object3D<Object3DEventMap>)
            tile.building.isUpdated = false
          }
        }
      }
    }

    const draw = () => renderer.render(scene, camera.camera)

    const sceneAPI = {
      scene,
      renderer,
      start: () => renderer.setAnimationLoop(draw),
      stop: () => renderer.setAnimationLoop(null),
      onMouseDown: (_e: MouseEvent) => { },
      onMouseMove: camera.onMouseMove,
      onMouseUp: camera.onMouseUp,
      onWheelScroll: camera.onWheelScroll,
      initializeTerrain,
      update,
      onSelectObject: undefined as ((object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>) => void) | undefined,
    }

    sceneAPI.onMouseDown = (e: MouseEvent) => {
      camera.onMouseDown(e)

      mouse.x = (e.clientX / renderer.domElement.clientWidth) * 2 - 1
      mouse.y = -(e.clientY / renderer.domElement.clientHeight) * 2 + 1

      raycaster.setFromCamera(mouse, camera.camera)
      let intersection = raycaster.intersectObjects(scene.children, false)

      if (intersection.length > 0) {
        if (selectedObject) selectedObject.material.emissive.setHex(0)
        selectedObject = intersection[0].object as Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>
        selectedObject.material.emissive.setHex(0x555555)

        // Check the API object's property instead of a local variable
        if (sceneAPI.onSelectObject) {
          sceneAPI.onSelectObject(selectedObject)
        }
      }
    }

    return sceneAPI
  }

  useEffect(() => {
    if (!renderTarget.current) return
    const city = initializeTiles(40)
    const scene = createScene()
    scene.initializeTerrain(city)
    scene.onSelectObject = (object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>) => {
      const { x, y } = object.userData
      const tile = city.data[x][y]
      const tool = activeTool.current
      if (tool === 'bulldoze') {
        // remove existing building
        tile.building = undefined
      } else if (tile.building === undefined) {
        // place building
        if (tool === undefined) return
        tile.building = buildingFactory[tool!]()
      }
      scene.update(city)
    }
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

  const toolbar = [
    { className: 'ui-button', onClick: () => { activeTool.current = 'residential' }, name: 'Residential' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'bulldoze' }, name: 'Bulldoze' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'commercial' }, name: 'Commercial' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'industrial' }, name: 'Industrial' },
    { className: 'ui-button', onClick: () => { activeTool.current = 'road' }, name: 'Road' },
  ]

  return (
    <main>
      <div className='ui-toolbar'>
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
