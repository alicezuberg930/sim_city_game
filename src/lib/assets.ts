import { BoxGeometry, Mesh, MeshLambertMaterial, MirroredRepeatWrapping, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader, type TextureEventMap } from "three"
import type { Building, BuildingType } from "../@types/city"

const cube = new BoxGeometry(1, 1, 1);

let loader = new TextureLoader();

const loadTexture = (textureName: string) => {
    const tex = loader.load(textureName)
    tex.colorSpace = SRGBColorSpace
    tex.wrapS = RepeatWrapping;
    tex.wrapT = MirroredRepeatWrapping;
    tex.repeat.set(1, 1);
    return tex;
}

/* Texture library */
// Credit: https://opengameart.org/content/free-urban-textures-buildings-apartments-shop-fronts
const textures: Record<string, Texture<HTMLImageElement, TextureEventMap>> = {
    'grass': loadTexture('/textures/grass.png'),
    'residential1': loadTexture('/textures/residential1.png'),
    'residential2': loadTexture('/textures/residential2.png'),
    'residential3': loadTexture('/textures/residential3.png'),
    'commercial1': loadTexture('/textures/commercial1.png'),
    'commercial2': loadTexture('/textures/commercial2.png'),
    'commercial3': loadTexture('/textures/commercial3.png'),
    'industrial1': loadTexture('/textures/industrial1.png'),
    'industrial2': loadTexture('/textures/industrial2.png'),
    'industrial3': loadTexture('/textures/industrial3.png')
};

const getTopMaterial = () => {
    return new MeshLambertMaterial({ color: 0x555555 })
}

const getSideMaterial = (textureName: string) => {
    return new MeshLambertMaterial({ map: textures[textureName].clone() })
}

const terrainAssets = {
    'grass': (x: number, y: number) => {
        const grassGeometry = new BoxGeometry(1, 1, 1)
        const material = getSideMaterial('grass')
        const grassMesh = new Mesh(grassGeometry, material)
        grassMesh.receiveShadow = true
        grassMesh.userData = {
            id: 'grass', x, y
        }
        grassMesh.position.set(x, -0.5, y)
        return grassMesh
    },
}

const buildingAssets = {
    'residential': (x: number, y: number, data: Building) => createZoneMesh(x, y, data),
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

    'commercial': (x: number, y: number, data: Building) => createZoneMesh(x, y, data),
    'industrial': (x: number, y: number, data: Building) => createZoneMesh(x, y, data),
    'road': (x: number, y: number) => {
        const roadGeometry = new BoxGeometry(1, 0.2, 1)
        const roadMaterial = new MeshLambertMaterial({ color: 0x11bda9 })
        const roadMesh = new Mesh(roadGeometry, roadMaterial)
        roadMesh.userData = {
            id: 'road', x, y
        }
        roadMesh.scale.set(1, 0.02, 1)
        roadMesh.position.set(x, 0.01, y)
        return roadMesh
    },
}

const createAssetInstance = (assetType: BuildingType, x: number, y: number, data: Building) => {
    if (assetType === 'road') {
        return buildingAssets[assetType](x, y)
    }
    return buildingAssets[assetType](x, y, data)
}

const createZoneMesh = (x: number, y: number, data: Building) => {
    const textureName = data.type! + data.style!
    const topMaterial = getTopMaterial()
    const sideMaterial = getSideMaterial(textureName)
    let materialArray = [sideMaterial, sideMaterial, topMaterial, topMaterial, sideMaterial, sideMaterial]
    let mesh = new Mesh(cube, materialArray)
    mesh.userData = { x, y };
    mesh.scale.set(0.8, (data.height - 0.95) / 2, 0.8);
    mesh.material.forEach(material => material.map?.repeat.set(1, data.height - 1));
    mesh.position.set(x, (data.height - 0.95) / 4, y);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

export { terrainAssets, createAssetInstance, createZoneMesh }
