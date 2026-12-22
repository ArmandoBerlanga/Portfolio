export const MENUBAR_HEIGHT = 28;
export const DOCK_RESERVE = 86; // mirrored by --dock-reserve in index.css
const EDGE_MARGIN = 80; // px of titlebar that must stay reachable
const BOTTOM_MARGIN = 60;
const OPEN_INSET = 8;

function clamp(value, min, max) {
    return Math.max(min, Math.min(value, max));
}

// The space between the menu bar and the dock.
function workArea() {
    const right = window.innerWidth;
    const bottom = window.innerHeight - DOCK_RESERVE;
    return { right, bottom, w: right, h: Math.max(0, bottom - MENUBAR_HEIGHT) };
}

// On viewports smaller than minSize the work area wins.
function fitMinSize(minSize, area) {
    return { w: Math.min(minSize.w, area.w), h: Math.min(minSize.h, area.h) };
}

export function clampPosition(x, y, w) {
    return {
        x: clamp(x, EDGE_MARGIN - w, window.innerWidth - EDGE_MARGIN),
        y: clamp(y, MENUBAR_HEIGHT, window.innerHeight - BOTTOM_MARGIN),
    };
}

export function clampBounds(bounds, minSize) {
    const area = workArea();
    const min = fitMinSize(minSize, area);
    const w = clamp(bounds.w, min.w, area.w);
    const h = clamp(bounds.h, min.h, area.h);
    return { ...clampPosition(bounds.x, bounds.y, w), w, h };
}

export function sameBounds(a, b) {
    return a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
}

// New windows open fully visible, just inside the work area.
export function openingBounds(bounds, minSize) {
    const area = workArea();
    const w = Math.min(bounds.w, area.w - OPEN_INSET * 2);
    const h = Math.min(bounds.h, area.h - OPEN_INSET * 2);
    return clampBounds(
        {
            w,
            h,
            x: clamp(bounds.x, OPEN_INSET, area.right - w - OPEN_INSET),
            y: clamp(
                bounds.y,
                MENUBAR_HEIGHT + OPEN_INSET,
                area.bottom - h - OPEN_INSET,
            ),
        },
        minSize,
    );
}

/*
 * Moves the dragged edges by dx/dy, stopping at the viewport sides, the menu
 * bar and the dock. An edge already past a limit (the window was moved there)
 * may stay but not grow. For clamped input the result is already clamped, so
 * committing it never makes the window jump.
 */
export function resizeBounds(start, edge, dx, dy, minSize) {
    const area = workArea();
    const min = fitMinSize(minSize, area);
    let left = start.x;
    let top = start.y;
    let right = left + start.w;
    let bottom = top + start.h;
    if (edge.includes("e")) {
        right = clamp(
            right + dx,
            Math.max(left + min.w, EDGE_MARGIN),
            Math.min(left + area.w, Math.max(area.right, right)),
        );
    }
    if (edge.includes("w")) {
        left = clamp(
            left + dx,
            Math.max(right - area.w, Math.min(0, left)),
            Math.min(right - min.w, area.right - EDGE_MARGIN),
        );
    }
    if (edge.includes("s")) {
        bottom = clamp(
            bottom + dy,
            top + min.h,
            Math.max(area.bottom, bottom),
        );
    }
    if (edge.includes("n")) {
        top = clamp(
            top + dy,
            Math.max(bottom - area.h, MENUBAR_HEIGHT),
            Math.min(bottom - min.h, window.innerHeight - BOTTOM_MARGIN),
        );
    }
    return { x: left, y: top, w: right - left, h: bottom - top };
}
