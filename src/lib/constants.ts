const LEFT_MOUSE_BUTTON = 0
const RIGHT_MOUSE_BUTTON = 2

const MIN_CAMERA_ELEVATION = 30
const MAX_CAMERA_ELEVATION = 90

const MIN_CAMERA_RADIUS = 10
const MAX_CAMERA_RADIUS = 40

const DEG_2_GRAD = Math.PI / 180

const ROTATION_SENSITIVITY = 0.5
const ZOOM_SENSITIVITY = 0.02
const PAN_SENSITIVITY = -0.01

const firstNames = [
    // Young Female Names
    'Emma', 'Olivia', 'Ava', 'Sophia', 'Isabella',

    // Young Male Names
    'Liam', 'Noah', 'William', 'James', 'Benjamin',

    // Old Female Names
    'Elizabeth', 'Margaret', 'Alice', 'Dorothy', 'Eleanor',

    // Old Male Names
    'John', 'Robert', 'William', 'Charles', 'Henry',

    // Gender-neutral Names
    'Alex', 'Taylor', 'Jordan', 'Casey', 'Robin'
];

const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Jones', 'Brown',
    'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor',
    'Anderson', 'Thomas', 'Jackson', 'White', 'Harris',
    'Clark', 'Lewis', 'Walker', 'Hall', 'Young',
    'Lee', 'King', 'Wright', 'Adams', 'Green'
];

export {
    firstNames,
    lastNames,
    LEFT_MOUSE_BUTTON,
    RIGHT_MOUSE_BUTTON,
    MAX_CAMERA_RADIUS,
    MIN_CAMERA_RADIUS,
    DEG_2_GRAD,
    ROTATION_SENSITIVITY,
    ZOOM_SENSITIVITY,
    PAN_SENSITIVITY,
    MIN_CAMERA_ELEVATION,
    MAX_CAMERA_ELEVATION
}