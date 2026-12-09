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
    #boundOnMouseDown = this.#onMouseDown.bind(this)
    #boundOnMouseUp = this.#onMouseUp.bind(this)
    #boundOnMouseMove = this.#onMouseMove.bind(this)
    #boundOnContextMenu = (event: MouseEvent) => event.preventDefault()

    constructor(renderTarget: HTMLDivElement) {
        this.renderTarget = renderTarget
        this.renderTarget.addEventListener('mousedown', this.#boundOnMouseDown, false);
        this.renderTarget.addEventListener('mouseup', this.#boundOnMouseUp, false);
        this.renderTarget.addEventListener('mousemove', this.#boundOnMouseMove, false);
        this.renderTarget.addEventListener('contextmenu', this.#boundOnContextMenu, false);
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

    dispose() {
        this.renderTarget.removeEventListener('mousedown', this.#boundOnMouseDown, false);
        this.renderTarget.removeEventListener('mouseup', this.#boundOnMouseUp, false);
        this.renderTarget.removeEventListener('mousemove', this.#boundOnMouseMove, false);
        this.renderTarget.removeEventListener('contextmenu', this.#boundOnContextMenu, false);
    }
}