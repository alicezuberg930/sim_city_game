import type { AssetManager } from "../assets/assetManager";

declare global {
    interface Window {
        assetManager: AssetManager;
    }
}

export { };