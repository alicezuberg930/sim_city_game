import { BoxGeometry, Mesh, MeshLambertMaterial } from "three"
const gameAssets = {
    'grass': (x: number, y: number) => {
        const grassGeometry = new BoxGeometry(1, 1, 1)
        const grassMaterial = new MeshLambertMaterial({ color: 0x00aa00 })
        const grassMesh = new Mesh(grassGeometry, grassMaterial)
        grassMesh.userData = {
            id: 'grass'
        }
        grassGeometry.dispose()
        grassMaterial.dispose()
        grassMesh.position.set(x, -0.5, y)
        return grassMesh
    },
    'small-house': (x: number, y: number) => {
        const buildingGeometry = new BoxGeometry(1, 1, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0x1245ff })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingGeometry.dispose()
        buildingMaterial.dispose()
        buildingMesh.position.set(x, 1 / 2, y)
        return buildingMesh
    },
    'large-house': (x: number, y: number) => {
        const buildingGeometry = new BoxGeometry(1, 2, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0xff12b0 })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingGeometry.dispose()
        buildingMaterial.dispose()
        buildingMesh.position.set(x, 2 / 2, y)
        return buildingMesh
    },
    'small-apartment': (x: number, y: number) => {
        const buildingGeometry = new BoxGeometry(1, 3, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0x00b3a7 })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingGeometry.dispose()
        buildingMaterial.dispose()
        buildingMesh.position.set(x, 3 / 2, y)
        return buildingMesh
    },
    'large-apartment': (x: number, y: number) => {
        const buildingGeometry = new BoxGeometry(1, 4, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0xe6d929 })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingGeometry.dispose()
        buildingMaterial.dispose()
        buildingMesh.position.set(x, 4 / 2, y)
        return buildingMesh
    },
    'small-skyscraper': (x: number, y: number) => {
        const buildingGeometry = new BoxGeometry(1, 5, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0x029e09 })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingGeometry.dispose()
        buildingMaterial.dispose()
        buildingMesh.position.set(x, 5 / 2, y)
        return buildingMesh
    },
    'large-skyscraper': (x: number, y: number) => {
        const buildingGeometry = new BoxGeometry(1, 8, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0x11bda9 })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingGeometry.dispose()
        buildingMaterial.dispose()
        buildingMesh.position.set(x, 8 / 2, y)
        return buildingMesh
    },
}

export { gameAssets }