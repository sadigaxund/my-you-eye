/**
 * The window an element is shown in. A component portalled into another window (`window.open`,
 * picture-in-picture) must measure and listen there: the main window's `ResizeObserver` and
 * `requestAnimationFrame` stand still while it is hidden, and its `instanceof` checks fail for the
 * other window's elements. Falls back to the main window.
 */
const viewOf = (el: Node | null | undefined): Window & typeof globalThis => el?.ownerDocument?.defaultView ?? window;

export { viewOf };
