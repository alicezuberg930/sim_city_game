import { PerspectiveCamera, Vector3 } from "three"
import { DEG_2_GRAD, LEFT_MOUSE_BUTTON, MAX_CAMERA_ELEVATION, MAX_CAMERA_RADIUS, MIN_CAMERA_ELEVATION, MIN_CAMERA_RADIUS, PAN_SENSITIVITY, RIGHT_MOUSE_BUTTON, ROTATION_SENSITIVITY, ZOOM_SENSITIVITY } from "./constants"

const setupCamera = (renderTarget: HTMLDivElement, isLeftMouseDown: React.MutableRefObject<boolean>, isRightMouseDown: React.MutableRefObject<boolean>) => {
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

export { setupCamera }