import { Group } from 'three';
import { VehicleGraphNode } from './vehicleGraphNode';
import { RAD2DEG } from 'three/src/math/MathUtils.js';

const roadOffset = 0.05;
const tileOffset = 0.25;

export class VehicleGraphTile extends Group {
    roadRotation: number;
    left: { in: VehicleGraphNode | null; out: VehicleGraphNode | null; };
    right: { in: VehicleGraphNode | null; out: VehicleGraphNode | null; };
    top: { in: VehicleGraphNode | null; out: VehicleGraphNode | null; };
    bottom: { in: VehicleGraphNode | null; out: VehicleGraphNode | null; };

    constructor(x: number, y: number, rotation: number) {
        super();

        this.position.set(x, 0, y);
        this.rotation.set(0, rotation, 0);

        this.roadRotation = Math.round(rotation * RAD2DEG);

        /**
         * @type {{ in: VehicleGraphNode, out: VehicleGraphNode }}
         */
        this.left = { in: null, out: null };

        /**
         * @type {{ in: VehicleGraphNode, out: VehicleGraphNode }}
         */
        this.right = { in: null, out: null };

        /**
         * @type {{ in: VehicleGraphNode, out: VehicleGraphNode }}
         */
        this.top = { in: null, out: null };

        /**
         * @type {{ in: VehicleGraphNode, out: VehicleGraphNode }}
         */
        this.bottom = { in: null, out: null };
    }

    /**
     * Factory function for creating a road tile of a specified type
     * @param {number} x
     * @param {number} y
     * @param {number} rotation
     * @param {string} style 
     * @returns {VehicleGraphTile | null}
     */
    static create(x: number, y: number, rotation: number, style: string): VehicleGraphTile | null {
        switch (style) {
            case 'end':
                return new EndRoadTile(x, y, rotation);
            case 'straight':
                return new StraightRoadTile(x, y, rotation);
            case 'corner':
                return new CornerRoadTile(x, y, rotation);
            case 'three-way':
                return new ThreeWayRoadTile(x, y, rotation);
            case 'four-way':
                return new FourWayRoadTile(x, y, rotation);
            default:
                console.error(`Road type ${style} is not a known value`);
                return null
        }
    }

    /**
     * Disconnect the tile from the vehicle graph
     */
    disconnectAll() {
        for (let node of this.children) {
            if (node instanceof VehicleGraphNode) {
                node.disconnectAll();
                node.removeFromParent();
            }
        }
    }

    /**
     * Get a random starting node for a vehicle
     * @returns {VehicleGraphNode}
     */
    getRandomNode(): VehicleGraphNode | null {
        const nodes = [];

        if (this.left.in) nodes.push(this.left.in);
        if (this.right.in) nodes.push(this.right.in);
        if (this.top.in) nodes.push(this.top.in);
        if (this.bottom.in) nodes.push(this.bottom.in);

        if (nodes.length > 0) {
            const i = Math.floor(nodes.length * Math.random());
            return nodes[i];
        } else {
            return null;
        }
    }

    getWorldLeftSide() {
        switch (this.roadRotation) {
            case 0: return this.left;
            case 90: return this.top;
            case 180: return this.right;
            case 270: return this.bottom;
            default: return this.left;
        }
    }

    getWorldRightSide() {
        switch (this.roadRotation) {
            case 0: return this.right;
            case 90: return this.bottom;
            case 180: return this.left;
            case 270: return this.top;
            default: return this.right;
        }
    }

    getWorldTopSide() {
        switch (this.roadRotation) {
            case 0: return this.top;
            case 90: return this.right;
            case 180: return this.bottom;
            case 270: return this.left;
            default: return this.top;
        }
    }

    getWorldBottomSide() {
        switch (this.roadRotation) {
            case 0: return this.bottom;
            case 90: return this.left;
            case 180: return this.top;
            case 270: return this.right;
            default: return this.bottom;
        }
    }
}

export class EndRoadTile extends VehicleGraphTile {
    constructor(x: number, y: number, rotation: number) {
        super(x, y, rotation);

        this.name = `EndRoadTile (${this.position})`

        this.bottom = {
            in: new VehicleGraphNode(roadOffset, tileOffset),
            out: new VehicleGraphNode(-roadOffset, tileOffset)
        };

        const midpoint = {
            in: new VehicleGraphNode(roadOffset, 0),
            out: new VehicleGraphNode(-roadOffset, 0)
        };

        if (this.bottom.in) this.add(this.bottom.in);
        if (this.bottom.out) this.add(this.bottom.out);
        this.add(midpoint.in);
        this.add(midpoint.out);

        // Connect together
        // Path #1: U-turn
        if (this.bottom.in) this.bottom.in.connect(midpoint.in);
        midpoint.in.connect(midpoint.out);
        if (this.bottom.out) midpoint.out.connect(this.bottom.out);
    }
}

export class StraightRoadTile extends VehicleGraphTile {
    constructor(x: number, y: number, rotation: number) {
        super(x, y, rotation);

        this.name = `StraightRoadTile (${this.position})`

        // Create nodes
        this.top = {
            in: new VehicleGraphNode(-roadOffset, -tileOffset),
            out: new VehicleGraphNode(roadOffset, -tileOffset)
        };

        this.bottom = {
            in: new VehicleGraphNode(roadOffset, tileOffset),
            out: new VehicleGraphNode(-roadOffset, tileOffset)
        };

        // Add to tile
        if (this.top.in) this.add(this.top.in);
        if (this.top.out) this.add(this.top.out);
        if (this.bottom.in) this.add(this.bottom.in);
        if (this.bottom.out) this.add(this.bottom.out);

        // Connect together
        // Path #1: Bottom -> Top
        if (this.bottom.in && this.top.out) this.bottom.in.connect(this.top.out);
        // Path #2: Top -> Bototm
        if (this.top.in && this.bottom.out) this.top.in.connect(this.bottom.out);
    }
}

export class CornerRoadTile extends VehicleGraphTile {
    constructor(x: number, y: number, rotation: number) {
        super(x, y, rotation);

        this.name = `CornerRoadTile (${this.position})`

        this.bottom = {
            in: new VehicleGraphNode(roadOffset, tileOffset + 0.1),
            out: new VehicleGraphNode(-roadOffset, tileOffset + 0.1)
        };

        this.right = {
            in: new VehicleGraphNode(tileOffset + 0.1, -roadOffset),
            out: new VehicleGraphNode(tileOffset + 0.1, roadOffset)
        };

        const midpointBottomRight = new VehicleGraphNode(
            tileOffset - 1.5 * roadOffset,
            tileOffset - 1.5 * roadOffset
        );

        const midpointTopLeft = new VehicleGraphNode(
            tileOffset - 3 * roadOffset,
            tileOffset - 3 * roadOffset
        );

        this.add(midpointBottomRight);
        this.add(midpointTopLeft);
        if (this.right.in) this.add(this.right.in);
        if (this.right.out) this.add(this.right.out);
        if (this.bottom.in) this.add(this.bottom.in);
        if (this.bottom.out) this.add(this.bottom.out);

        // Connect together
        // Path #1: Bottom -> Right
        if (this.bottom.in) this.bottom.in.connect(midpointBottomRight);
        if (this.right.out) midpointBottomRight.connect(this.right.out);
        // Path #2: Right -> Bottom
        if (this.right.in) this.right.in.connect(midpointTopLeft);
        if (this.bottom.out) midpointTopLeft.connect(this.bottom.out);
    }
}

export class ThreeWayRoadTile extends VehicleGraphTile {
    constructor(x: number, y: number, rotation: number) {
        super(x, y, rotation);

        this.name = `TeeRoadTile (${this.position})`

        // Create nodes
        this.left = {
            in: new VehicleGraphNode(-tileOffset, roadOffset),
            out: new VehicleGraphNode(-tileOffset, -roadOffset)
        };

        this.right = {
            in: new VehicleGraphNode(tileOffset, -roadOffset),
            out: new VehicleGraphNode(tileOffset, roadOffset)
        };

        this.bottom = {
            in: new VehicleGraphNode(roadOffset, tileOffset),
            out: new VehicleGraphNode(-roadOffset, tileOffset)
        };

        const midpointBottomLeft = new VehicleGraphNode(-roadOffset, roadOffset);
        const midpointBottomRight = new VehicleGraphNode(roadOffset, roadOffset);
        const midpointTopLeft = new VehicleGraphNode(-roadOffset, -roadOffset);
        const midpointTopRight = new VehicleGraphNode(roadOffset, -roadOffset);

        // Add to tile
        if (this.left.in) this.add(this.left.in);
        if (this.left.out) this.add(this.left.out);
        if (this.right.in) this.add(this.right.in);
        if (this.right.out) this.add(this.right.out);
        if (this.bottom.in) this.add(this.bottom.in);
        if (this.bottom.out) this.add(this.bottom.out);
        this.add(midpointBottomLeft);
        this.add(midpointBottomRight);
        this.add(midpointTopLeft);
        this.add(midpointTopRight);

        // Connect midpoints
        midpointBottomLeft.connect(midpointBottomRight);
        midpointBottomRight.connect(midpointTopRight);
        midpointTopRight.connect(midpointTopLeft);
        midpointTopLeft.connect(midpointBottomLeft);

        // Connect inputs to midpoints
        if (this.left.in) this.left.in.connect(midpointBottomLeft);
        if (this.right.in) this.right.in.connect(midpointTopRight);
        if (this.bottom.in) this.bottom.in.connect(midpointBottomRight);

        // Connect midpoints to outputs
        if (this.bottom.out) midpointBottomLeft.connect(this.bottom.out);
        if (this.right.out) midpointBottomRight.connect(this.right.out);
        if (this.left.out) midpointTopLeft.connect(this.left.out);
    }
}

export class FourWayRoadTile extends VehicleGraphTile {
    constructor(x: number, y: number, rotation: number) {
        super(x, y, rotation);

        this.name = `IntersectionRoadTile (${this.position})`

        // Create nodes
        this.left = {
            in: new VehicleGraphNode(-tileOffset, roadOffset),
            out: new VehicleGraphNode(-tileOffset, -roadOffset)
        };

        this.right = {
            in: new VehicleGraphNode(tileOffset, -roadOffset),
            out: new VehicleGraphNode(tileOffset, roadOffset)
        };

        this.bottom = {
            in: new VehicleGraphNode(roadOffset, tileOffset),
            out: new VehicleGraphNode(-roadOffset, tileOffset)
        };

        this.top = {
            in: new VehicleGraphNode(-roadOffset, -tileOffset),
            out: new VehicleGraphNode(roadOffset, -tileOffset)
        };

        const midpointBottomLeft = new VehicleGraphNode(-roadOffset, roadOffset);
        const midpointBottomRight = new VehicleGraphNode(roadOffset, roadOffset);
        const midpointTopLeft = new VehicleGraphNode(-roadOffset, -roadOffset);
        const midpointTopRight = new VehicleGraphNode(roadOffset, -roadOffset);

        // Add to tile
        if (this.left.in) this.add(this.left.in);
        if (this.left.out) this.add(this.left.out);
        if (this.right.in) this.add(this.right.in);
        if (this.right.out) this.add(this.right.out);
        if (this.bottom.in) this.add(this.bottom.in);
        if (this.bottom.out) this.add(this.bottom.out);
        if (this.top.in) this.add(this.top.in);
        if (this.top.out) this.add(this.top.out);
        this.add(midpointBottomLeft);
        this.add(midpointBottomRight);
        this.add(midpointTopLeft);
        this.add(midpointTopRight);

        // Connect midpoints
        midpointBottomLeft.connect(midpointBottomRight);
        midpointBottomRight.connect(midpointTopRight);
        midpointTopRight.connect(midpointTopLeft);
        midpointTopLeft.connect(midpointBottomLeft);

        // Connect inputs to midpoints
        if (this.left.in) this.left.in.connect(midpointBottomLeft);
        if (this.right.in) this.right.in.connect(midpointTopRight);
        if (this.bottom.in) this.bottom.in.connect(midpointBottomRight);
        if (this.top.in) this.top.in.connect(midpointTopLeft);

        // Connect midpoints to outputs
        if (this.bottom.out) midpointBottomLeft.connect(this.bottom.out);
        if (this.right.out) midpointBottomRight.connect(this.right.out);
        if (this.top.out) midpointTopRight.connect(this.top.out);
        if (this.left.out) midpointTopLeft.connect(this.left.out);
    }
}