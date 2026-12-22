import { Suspense, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ErrorBoundary from '../../components/ErrorBoundary';
import Spinner from './Spinner';
import { useWindowActions } from '../WindowManagerContext';
import { MENUBAR_HEIGHT, resizeBounds } from '../geometry';
import useWindowDrag from '../useWindowDrag';
import useWindowResize, { RESIZE_EDGES, edgeCursor } from '../useWindowResize';

const KEYBOARD_STEP = 20;
const ZOOM_FALLBACK_MS = 400;

const EDGE_CLASSES = {
    n: 'top-0 left-3 right-3 h-1.5',
    s: 'bottom-0 left-3 right-3 h-1.5',
    e: 'right-0 top-3 bottom-3 w-1.5',
    w: 'left-0 top-3 bottom-3 w-1.5',
    ne: 'top-0 right-0 size-3',
    nw: 'top-0 left-0 size-3',
    se: 'bottom-0 right-0 size-3',
    sw: 'bottom-0 left-0 size-3'
};

function TrafficLight({ color, label, glyph, onClick, focused }) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className={`group/light relative size-[13px] rounded-full transition-colors duration-200 before:absolute before:-inset-1.5 active:brightness-85 ${
                focused ? color : 'bg-[#c8c8cc] dark:bg-[#4a4a52]'
            }`}
        >
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[9px] font-bold leading-none text-black/55 opacity-0 transition-opacity duration-100 group-hover/lights:opacity-100">
                {glyph}
            </span>
        </button>
    );
}

TrafficLight.propTypes = {
    color: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    glyph: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
    focused: PropTypes.bool.isRequired
};

// Menus and Spotlight keep focus while open; windows are dialogs too.
function inOverlay(el) {
    return Boolean(el?.closest('[role="menu"], [role="dialog"]:not([data-window])'));
}

// Mounts together with the lazy app content, so its effect marks the reveal.
function OnReveal({ onReveal }) {
    const reveal = useEffectEvent(onReveal);
    useEffect(() => reveal(), []);
    return null;
}

OnReveal.propTypes = {
    onReveal: PropTypes.func.isRequired
};

export default function Window({ app, win, focused }) {
    const { closeApp, minimize, toggleMaximize, focus, setBounds } = useWindowActions();
    const elRef = useRef(null);
    const animRef = useRef(null);
    const [anim, setAnim] = useState('opening');
    const [zooming, setZooming] = useState(false);
    const { bounds, minimized, maximized, zIndex } = win;
    const [wasMinimized, setWasMinimized] = useState(minimized);
    const interactive = !maximized && !zooming && anim === null;

    // Adjusted during render so a restored window never paints at full size first.
    if (minimized !== wasMinimized) {
        setWasMinimized(minimized);
        if (!minimized) {
            setAnim('restoring');
        }
    }

    const drag = useWindowDrag({
        elRef,
        bounds,
        onCommit: b => setBounds(app.id, b),
        disabled: !interactive
    });
    const { handlersFor } = useWindowResize({
        elRef,
        bounds,
        minSize: app.minSize,
        onCommit: b => setBounds(app.id, b),
        disabled: !interactive
    });

    // DOM focus follows window focus. When minimizing, the dock icon takes it
    // first; a window that becomes focused then claims it from there.
    useEffect(() => {
        const el = elRef.current;
        const active = document.activeElement;
        if (minimized) {
            if (active === document.body || el.contains(active)) {
                document.getElementById(`dock-${app.id}`)?.focus();
            }
            return;
        }
        if (focused && !el.contains(active) && !inOverlay(active)) {
            el.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
            if (!el.contains(document.activeElement)) {
                el.focus({ preventScroll: true });
            }
        }
    }, [app, focused, minimized]);

    // Closing drops focus to <body>; runs before the next window claims it.
    // Hidden apps lose their dock icon on close, so the first one stands in.
    useEffect(
        () => () => {
            if (document.activeElement === document.body) {
                document.querySelector(app.hidden ? '[id^="dock-"]' : `#dock-${app.id}`)?.focus();
            }
        },
        [app]
    );

    // For when the target could not take focus at first (lazy content, or still
    // turning visible on restore). Does nothing if the user moved focus since.
    function handOffFocus() {
        if (document.activeElement === elRef.current) {
            elRef.current.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
        }
    }

    // Aim the minimize/restore/close animations at this app's dock icon. Opening
    // stays centered — origin travel reads as jumpy at window scale.
    useLayoutEffect(() => {
        const icon = document.getElementById(`dock-${app.id}`);
        if (anim === null || anim === 'opening' || !icon) {
            return;
        }
        const rect = icon.getBoundingClientRect();
        const frame = elRef.current.getBoundingClientRect();
        animRef.current.style.transformOrigin = `${rect.left + rect.width / 2 - frame.left}px ${rect.top - frame.top}px`;
    }, [anim, app.id]);

    // transitionend can be skipped (interrupted or zero-length transitions).
    useEffect(() => {
        if (!zooming) {
            return undefined;
        }
        const timer = setTimeout(() => setZooming(false), ZOOM_FALLBACK_MS);
        return () => clearTimeout(timer);
    }, [zooming, maximized]);

    function zoom() {
        setZooming(true);
        toggleMaximize(app.id);
    }

    function onTransitionEnd(e) {
        if (e.target === elRef.current) {
            setZooming(false);
        }
    }

    // Pressing the titlebar must not pull focus off the window's content.
    function onTitlebarMouseDown(e) {
        if (!e.target.closest('button, [role="button"]') && elRef.current.contains(document.activeElement)) {
            e.preventDefault();
        }
    }

    function onAnimationEnd(e) {
        if (e.target !== animRef.current) {
            return;
        }
        if (anim === 'closing') {
            closeApp(app.id);
            return;
        }
        if (anim === 'minimizing') {
            minimize(app.id);
        }
        if (anim === 'restoring') {
            handOffFocus();
        }
        if (animRef.current) {
            animRef.current.style.transformOrigin = '';
        }
        setAnim(null);
    }

    function onTitlebarKeyDown(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            zoom();
            return;
        }
        if (maximized) {
            return;
        }
        const deltas = {
            ArrowUp: [0, -KEYBOARD_STEP],
            ArrowDown: [0, KEYBOARD_STEP],
            ArrowLeft: [-KEYBOARD_STEP, 0],
            ArrowRight: [KEYBOARD_STEP, 0]
        };
        const delta = deltas[e.key];
        if (!delta) {
            return;
        }
        e.preventDefault();
        setZooming(false);
        const [dx, dy] = delta;
        setBounds(
            app.id,
            e.shiftKey
                ? resizeBounds(bounds, 'se', dx, dy, app.minSize)
                : { ...bounds, x: bounds.x + dx, y: bounds.y + dy }
        );
    }

    const animClass = {
        opening: 'animate-[win-open_420ms_var(--ease-mac-spring)]',
        closing: 'animate-[win-close_180ms_var(--ease-mac-exit)_forwards]',
        minimizing: 'animate-[win-minimize_300ms_var(--ease-mac-exit)_forwards]',
        restoring: 'animate-[win-restore_260ms_var(--ease-mac)]'
    }[anim];

    const frameStyle = {
        zIndex,
        top: 0,
        left: 0,
        width: maximized ? '100vw' : bounds.w,
        height: maximized ? `calc(100dvh - ${MENUBAR_HEIGHT}px - var(--dock-reserve))` : bounds.h,
        transform: maximized
            ? `translate3d(0, ${MENUBAR_HEIGHT}px, 0)`
            : `translate3d(${bounds.x}px, ${bounds.y}px, 0)`
    };

    return (
        <section
            ref={elRef}
            role="dialog"
            aria-label={app.title}
            tabIndex={-1}
            data-window={app.id}
            onPointerDownCapture={() => {
                if (!focused) {
                    focus(app.id);
                }
            }}
            onTransitionEnd={onTransitionEnd}
            style={frameStyle}
            className={`absolute outline-none [contain:layout] ${minimized ? 'invisible' : ''} ${
                zooming ? 'transition-[transform,width,height] duration-300 ease-mac' : 'transition-none'
            }`}
        >
            {/*
             * Positioning lives on the outer element (translate3d / drag);
             * open/close/minimize animations run here so their transform
             * keyframes never override the window's x/y.
             */}
            <div
                ref={animRef}
                onAnimationEnd={onAnimationEnd}
                className={`glass-window flex h-full flex-col overflow-hidden text-ink ${maximized ? '' : 'rounded-xl'} ${
                    focused ? 'shadow-window' : 'shadow-window-blur'
                } transition-[box-shadow] duration-200 ${animClass ?? ''}`}
            >
                {/* Titlebar */}
                <header
                    className="relative flex h-10 shrink-0 select-none items-center bg-titlebar shadow-[inset_0_-0.5px_0_var(--window-divider)]"
                    onMouseDown={onTitlebarMouseDown}
                    onDoubleClick={zoom}
                    {...(interactive ? drag : {})}
                    style={{ touchAction: 'none' }}
                >
                    <div className="group/lights flex items-center gap-2 pl-3">
                        <TrafficLight
                            color="bg-light-red"
                            label={`Close ${app.title}`}
                            glyph="×"
                            onClick={() => setAnim('closing')}
                            focused={focused}
                        />
                        <TrafficLight
                            color="bg-light-yellow"
                            label={`Minimize ${app.title}`}
                            glyph="−"
                            onClick={() => setAnim('minimizing')}
                            focused={focused}
                        />
                        <TrafficLight
                            color="bg-light-green"
                            label={`${maximized ? 'Restore' : 'Maximize'} ${app.title}`}
                            glyph="+"
                            onClick={zoom}
                            focused={focused}
                        />
                    </div>
                    <span
                        role="button"
                        tabIndex={0}
                        aria-label={`${app.title} window. Use arrow keys to move, Shift plus arrows to resize, Enter to maximize.`}
                        onKeyDown={onTitlebarKeyDown}
                        className={`absolute left-1/2 -translate-x-1/2 cursor-default rounded text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                            focused ? 'text-ink-2' : 'text-ink-3'
                        }`}
                    >
                        {app.title}
                    </span>
                </header>

                {/* Content */}
                <div className="@container min-h-0 flex-1 select-text overflow-y-auto overflow-x-hidden">
                    <ErrorBoundary>
                        <Suspense fallback={<Spinner />}>
                            <app.Component />
                            <OnReveal onReveal={handOffFocus} />
                        </Suspense>
                    </ErrorBoundary>
                </div>
            </div>

            {/* Resize handles */}
            {interactive &&
                RESIZE_EDGES.map(edge => (
                    <div
                        key={edge}
                        aria-hidden="true"
                        className={`absolute ${EDGE_CLASSES[edge]}`}
                        style={{
                            cursor: edgeCursor(edge),
                            touchAction: 'none'
                        }}
                        {...handlersFor(edge)}
                    />
                ))}
        </section>
    );
}

Window.propTypes = {
    app: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        minSize: PropTypes.object.isRequired,
        hidden: PropTypes.bool,
        Component: PropTypes.elementType.isRequired
    }).isRequired,
    win: PropTypes.shape({
        bounds: PropTypes.object.isRequired,
        minimized: PropTypes.bool.isRequired,
        maximized: PropTypes.bool.isRequired,
        zIndex: PropTypes.number.isRequired
    }).isRequired,
    focused: PropTypes.bool.isRequired
};
