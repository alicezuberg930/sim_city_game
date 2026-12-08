/** 
 * Manages mouse and keyboard input
 */
export class InputManager {
    /**
     * Last mouse position
     * @type {x: number, y: number}
     */
    mouse: { x: number, y: number } = { x: 0, y: 0 };
    /**
     * True if left mouse button is currently down
     * @type {boolean}
     */
    isLeftMouseDown: boolean = false;
    /**
     * True if the middle mouse button is currently down
     * @type {boolean}
     */
    isMiddleMouseDown: boolean = false;
    /**
     * True if the right mouse button is currently down
     * @type {boolean}
     */
    isRightMouseDown: boolean = false;

    renderTarget: HTMLDivElement

    constructor(renderTarget: HTMLDivElement) {
        this.renderTarget = renderTarget
        this.renderTarget.addEventListener('mousedown', this.#onMouseDown.bind(this), false);
        this.renderTarget.addEventListener('mouseup', this.#onMouseUp.bind(this), false);
        this.renderTarget.addEventListener('mousemove', this.#onMouseMove.bind(this), false);
        this.renderTarget.addEventListener('contextmenu', (event) => event.preventDefault(), false);
    }

    /**
     * Event handler for `mousedown` event
     * @param {MouseEvent} event 
     */
    #onMouseDown(event: MouseEvent) {
        if (event.button === 0) {
            this.isLeftMouseDown = true;
        }
        if (event.button === 1) {
            this.isMiddleMouseDown = true;
        }
        if (event.button === 2) {
            this.isRightMouseDown = true;
        }
    }

    /**
     * Event handler for `mouseup` event
     * @param {MouseEvent} event 
     */
    #onMouseUp(event: MouseEvent) {
        if (event.button === 0) {
            this.isLeftMouseDown = false;
        }
        if (event.button === 1) {
            this.isMiddleMouseDown = false;
        }
        if (event.button === 2) {
            this.isRightMouseDown = false;
        }
    }

    /**
     * Event handler for 'mousemove' event
     * @param {MouseEvent} event 
     */
    #onMouseMove(event: MouseEvent) {
        this.isLeftMouseDown = (event.buttons & 1) !== 0;
        this.isRightMouseDown = (event.buttons & 2) !== 0;
        this.isMiddleMouseDown = (event.buttons & 4) !== 0;
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
    }
}