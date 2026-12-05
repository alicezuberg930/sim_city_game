import { useEffect, useState } from 'react'
import { DirectionalLight, Mesh, PointLight, SpotLight, type Scene, type WebGLRenderer } from 'three'

type PerformanceWithMemory = Performance & {
    memory?: { usedJSHeapSize: number }
    measureUserAgentSpecificMemory?: () => Promise<{ bytes: number }>
}

type MonitorStats = {
    fps: number | null
    frameTime: number | null
    jsMemory: number | null
    geometries: number | null
    textures: number | null
    triangles: number | null
    drawCalls: number | null
    shadowMapsEnabled: boolean | null
    shadowLightCount: number | null
    shadowResolution: string | null
    shadowCasters: number | null
    shadowReceivers: number | null
}

const initialStats: MonitorStats = {
    fps: null,
    frameTime: null,
    jsMemory: null,
    geometries: null,
    textures: null,
    triangles: null,
    drawCalls: null,
    shadowMapsEnabled: null,
    shadowLightCount: null,
    shadowResolution: null,
    shadowCasters: null,
    shadowReceivers: null,
}

const formatMemory = (bytes: number | null) => bytes === null ? 'Unavailable' : `${(bytes / 1024 / 1024).toFixed(1)} MB`

type PerformanceMonitorProps = {
    renderer: WebGLRenderer | null
    scene: Scene | null
}

export const PerformanceMonitor = ({ renderer, scene }: PerformanceMonitorProps) => {
    const [stats, setStats] = useState(initialStats)

    useEffect(() => {
        let frameId = 0
        let lastFrameTime: number | null = null
        let frameCount = 0
        let elapsed = 0
        let frameTimeTotal = 0
        let lastSample = 0
        let active = true

        const sampleMemory = async () => {
            const perf = performance as PerformanceWithMemory
            try {
                if (perf.measureUserAgentSpecificMemory) {
                    const result = await perf.measureUserAgentSpecificMemory()
                    if (active) setStats((current) => ({ ...current, jsMemory: result.bytes }))
                } else if (perf.memory) {
                    setStats((current) => ({ ...current, jsMemory: perf.memory!.usedJSHeapSize }))
                }
            } catch {
                // This API can be unavailable unless the page is served in a secure,
                // cross-origin-isolated context. Keep the previous value if it fails.
            }
        }

        const sampleFrame = (time: number) => {
            if (lastFrameTime !== null) {
                const delta = time - lastFrameTime
                if (Number.isFinite(delta) && delta > 0) {
                    frameCount += 1
                    elapsed += delta
                    frameTimeTotal += delta
                }
            }
            lastFrameTime = time

            if (elapsed >= 500 && frameCount > 0 && Number.isFinite(elapsed)) {
                const renderStats = renderer?.info
                const fps = (frameCount * 1000) / elapsed
                const frameTime = frameTimeTotal / frameCount
                let shadowLightCount = 0
                let shadowResolution: string | null = null
                let shadowCasters = 0
                let shadowReceivers = 0
                scene?.traverse((object) => {
                    if (object instanceof DirectionalLight || object instanceof SpotLight || object instanceof PointLight) {
                        if (object.castShadow) {
                            shadowLightCount += 1
                            const width = object.shadow.map?.width ?? object.shadow.mapSize.x
                            const height = object.shadow.map?.height ?? object.shadow.mapSize.y
                            shadowResolution ??= `${width} x ${height}${object instanceof PointLight ? ' x 6' : ''}`
                        }
                    }
                    if (object instanceof Mesh) {
                        if (object.castShadow) shadowCasters += 1
                        if (object.receiveShadow) shadowReceivers += 1
                    }
                })
                setStats((current) => ({
                    ...current,
                    fps: Number.isFinite(fps) ? Math.round(fps) : null,
                    frameTime: Number.isFinite(frameTime) ? frameTime : null,
                    geometries: renderStats?.memory.geometries ?? null,
                    textures: renderStats?.memory.textures ?? null,
                    triangles: renderStats?.render.triangles ?? null,
                    drawCalls: renderStats?.render.calls ?? null,
                    shadowMapsEnabled: renderer?.shadowMap.enabled ?? null,
                    shadowLightCount,
                    shadowResolution,
                    shadowCasters,
                    shadowReceivers,
                }))
                frameCount = 0
                elapsed = 0
                frameTimeTotal = 0
            }

            if (time - lastSample >= 2000) {
                lastSample = time
                void sampleMemory()
            }
            frameId = requestAnimationFrame(sampleFrame)
        }

        frameId = requestAnimationFrame(sampleFrame)
        return () => {
            active = false
            cancelAnimationFrame(frameId)
        }
    }, [renderer])

    return (
        <section
            aria-label="Performance monitor"
            className="absolute right-0 top-0 z-50 min-w-44 rounded-md border border-white/10 bg-gray-950/85 p-3 text-xs text-white shadow-lg backdrop-blur"
        >
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/70">Performance</h2>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
                <dt>FPS</dt><dd>{stats.fps ?? '--'}</dd>
                <dt>Frame time</dt><dd>{stats.frameTime === null ? '--' : `${stats.frameTime.toFixed(1)} ms`}</dd>
                <dt>Memory estimate</dt><dd>{formatMemory(stats.jsMemory)}</dd>
                <dt>Geometries</dt><dd>{stats.geometries ?? '--'}</dd>
                <dt>Textures</dt><dd>{stats.textures ?? '--'}</dd>
                <dt>Triangles</dt><dd>{stats.triangles?.toLocaleString() ?? '--'}</dd>
                <dt>Draw calls</dt><dd>{stats.drawCalls ?? '--'}</dd>
                <dt>Shadow maps</dt><dd>{stats.shadowMapsEnabled === null ? '--' : stats.shadowMapsEnabled ? `On (${stats.shadowLightCount})` : 'Off'}</dd>
                <dt>Shadow map size</dt><dd>{stats.shadowResolution ?? '--'}</dd>
                <dt>Shadow casters</dt><dd>{stats.shadowCasters ?? '--'}</dd>
                <dt>Shadow receivers</dt><dd>{stats.shadowReceivers ?? '--'}</dd>
            </dl>
        </section>
    )
}
