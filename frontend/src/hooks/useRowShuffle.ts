import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/utils/motion";

const DURATION = 400;

// When orderKey changes (a new sort or filter), slides each row from where it
// was to its new place (FLIP: measure, move, animate back to zero); rows new
// to the table just appear. Returns a ref callback for each row's key
export function useRowShuffle<Key>(orderKey: unknown) {
  const rows = useRef(new Map<Key, HTMLElement>());
  const previousTops = useRef(new Map<Key, number>());
  const previousKey = useRef(orderKey);

  useLayoutEffect(() => {
    const tops = new Map<Key, number>();
    rows.current.forEach((row, key) => tops.set(key, row.offsetTop));
    const previous = previousTops.current;
    previousTops.current = tops;

    const changed = previousKey.current !== orderKey;
    previousKey.current = orderKey;
    if (!changed || prefersReducedMotion()) return;

    const options = { duration: DURATION, easing: "ease-in-out" };
    rows.current.forEach((row, key) => {
      const before = previous.get(key);
      const top = tops.get(key);
      if (before !== undefined && top !== undefined && before !== top) {
        row.animate(
          [
            { transform: `translateY(${before - top}px)` },
            { transform: "none" },
          ],
          options,
        );
      }
    });
  });

  return (key: Key) => (row: HTMLElement | null) => {
    if (row) rows.current.set(key, row);
    else rows.current.delete(key);
  };
}
