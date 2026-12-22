/** A row's place in the list as measured when the drag started (viewport pixels). */
export interface RowBox {
  top: number;
  height: number;
  /** Space to the neighbouring row (`gap`, `space-y`, margins); 0 in a one-row list. */
  gap: number;
}

/** Rounding slack, so a row clamped to the list's edge still counts as having reached it. */
const SLACK = 0.5;

export function measureRows(rows: (HTMLElement | undefined)[]): RowBox[] {
  const rects = rows.map((el) => el?.getBoundingClientRect());
  return rects.map((r, i) => {
    const top = r?.top ?? 0;
    const height = r?.height ?? 0;
    const next = rects[i + 1];
    const prev = rects[i - 1];
    const gap = next ? next.top - (top + height) : prev ? top - prev.bottom : 0;
    return { top, height, gap };
  });
}

/** Keep the dragged row inside the list's extent. */
export function clampOffset(boxes: RowBox[], start: number, dy: number): number {
  const own = boxes[start];
  const last = boxes[boxes.length - 1];
  return Math.min(Math.max(dy, boxes[0].top - own.top), last.top + last.height - (own.top + own.height));
}

/**
 * Index the dragged row would land on. It passes a row when its centre reaches that row's
 * centre, or when its leading edge reaches that row's far edge: the second is what lets a
 * tall row pass short ones (its centre cannot get that far). Equal heights: centres only.
 */
export function overIndex(boxes: RowBox[], start: number, dy: number): number {
  const top = boxes[start].top + dy;
  const bottom = top + boxes[start].height;
  const center = (top + bottom) / 2;
  let over = start;
  boxes.forEach((b, j) => {
    const mid = b.top + b.height / 2;
    if (j > start && (center >= mid - SLACK || bottom >= b.top + b.height - SLACK)) over = Math.max(over, j);
    if (j < start && (center <= mid + SLACK || top <= b.top + SLACK)) over = Math.min(over, j);
  });
  return over;
}
