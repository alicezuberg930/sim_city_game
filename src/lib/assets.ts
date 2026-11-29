import { BoxGeometry, Mesh, MeshLambertMaterial } from "three"
import type { Building, BuildingType } from "../@types/city"
const terrainAssets = {
    'grass': (x: number, y: number) => {
        const grassGeometry = new BoxGeometry(1, 1, 1)
        const grassMaterial = new MeshLambertMaterial({ color: 0x00aa00 })
        const grassMesh = new Mesh(grassGeometry, grassMaterial)
        grassMesh.userData = {
            id: 'grass', x, y
        }
        grassMesh.position.set(x, -0.5, y)
        return grassMesh
    },
}

const buildingAssets = {
    'residential': (x: number, y: number, data: Building) => {
        const buildingGeometry = new BoxGeometry(1, 1, 1)
        const buildingMaterial = new MeshLambertMaterial({ color: 0x1245ff })
        const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
        buildingMesh.userData = {
            id: 'residential', x, y, data
        }
        buildingMesh.scale.set(1, data.height, 1)
        buildingMesh.position.set(x, data.height / 2, y)
        return buildingMesh
    },
    // 'small-house': (x: number, y: number) => {
    //     const buildingGeometry = new BoxGeometry(1, 1, 1)
    //     const buildingMaterial = new MeshLambertMaterial({ color: 0x1245ff })
    //     const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
    //     buildingMesh.userData = {
    //         id: 'small-house', x, y
    //     }
    //     buildingMesh.position.set(x, 1 / 2, y)
    //     return buildingMesh
    // },
    // 'large-house': (x: number, y: number) => {
    //     const buildingGeometry = new BoxGeometry(1, 2, 1)
    //     const buildingMaterial = new MeshLambertMaterial({ color: 0xff12b0 })
    //     const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
    //     buildingMesh.userData = {
    //         id: 'large-house', x, y
    //     }
    //     buildingMesh.position.set(x, 2 / 2, y)
    //     return buildingMesh
    // },
    // 'small-apartment': (x: number, y: number) => {
    //     const buildingGeometry = new BoxGeometry(1, 3, 1)
    //     const buildingMaterial = new MeshLambertMaterial({ color: 0x00b3a7 })
    //     const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
    //     buildingMesh.userData = {
    //         id: 'small-apartment', x, y
    //     }
    //     buildingMesh.position.set(x, 3 / 2, y)
    //     return buildingMesh
    // },
    // 'large-apartment': (x: number, y: number) => {
    //     const buildingGeometry = new BoxGeometry(1, 4, 1)
    //     const buildingMaterial = new MeshLambertMaterial({ color: 0xe6d929 })
    //     const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
    //     buildingMesh.userData = {
    //         id: 'large-apartment', x, y
    //     }
    //     buildingMesh.position.set(x, 4 / 2, y)
    //     return buildingMesh
    // },
    // 'small-skyscraper': (x: number, y: number) => {
    //     const buildingGeometry = new BoxGeometry(1, 5, 1)
    //     const buildingMaterial = new MeshLambertMaterial({ color: 0x029e09 })
    //     const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
    //     buildingMesh.userData = {
    //         id: 'small-skyscraper', x, y
    //     }
    //     buildingMesh.position.set(x, 5 / 2, y)
    //     return buildingMesh
    // },
    // 'large-skyscraper': (x: number, y: number) => {
    //     const buildingGeometry = new BoxGeometry(1, 8, 1)
    //     const buildingMaterial = new MeshLambertMaterial({ color: 0x11bda9 })
    //     const buildingMesh = new Mesh(buildingGeometry, buildingMaterial)
    //     buildingMesh.userData = {
    //         id: 'large-skyscraper', x, y
    //     }
    //     buildingMesh.position.set(x, 8 / 2, y)
    //     return buildingMesh
    // },

    'commercial': (x: number, y: number, data: Building) => {
        const commercialGeometry = new BoxGeometry(1, 2, 1)
        const commercialMaterial = new MeshLambertMaterial({ color: 0x11bda9 })
        const commercialMesh = new Mesh(commercialGeometry, commercialMaterial)
        commercialMesh.userData = {
            id: 'commercial', x, y, data
        }
        commercialMesh.scale.set(1, data.height, 1)
        commercialMesh.position.set(x, data.height, y)
        return commercialMesh
    },
    'industrial': (x: number, y: number, data: Building) => {
        const industrialGeometry = new BoxGeometry(1, 2, 1)
        const industrialMaterial = new MeshLambertMaterial({ color: 0x11bda9 })
        const industrialMesh = new Mesh(industrialGeometry, industrialMaterial)
        industrialMesh.userData = {
            id: 'industrial', x, y, data
        }
        industrialMesh.scale.set(1, data.height, 1)
        industrialMesh.position.set(x, data.height, y)
        return industrialMesh
    },
    'road': (x: number, y: number) => {
        const roadGeometry = new BoxGeometry(1, 0.2, 1)
        const roadMaterial = new MeshLambertMaterial({ color: 0x11bda9 })
        const roadMesh = new Mesh(roadGeometry, roadMaterial)
        roadMesh.userData = {
            id: 'road', x, y
        }
        roadMesh.position.set(x, 0.1, y)
        return roadMesh
    },
}

const createAssetInstance = (assetId: BuildingType, x: number, y: number, data: Building) => {
    if (assetId === 'road') {
        return buildingAssets[assetId](x, y)
    }
    return buildingAssets[assetId](x, y, data)
}

export { terrainAssets, createAssetInstance }
