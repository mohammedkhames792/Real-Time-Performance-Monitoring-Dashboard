import { useEffect } from "react";
import type { RefObject } from "react";

/** Calls `handler` on outside pointer-down or Escape while `active`. Listeners are removed on cleanup. */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, handler: () => void): void {
  useEffect(() => {
    if (!active) return;
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handler();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, active, handler]);
}

