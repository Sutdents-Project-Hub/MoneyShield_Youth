import { useLayoutEffect, useRef } from "react";

/** Move reading focus without disturbing a view that already shows the next action. */
export function focusContent(target: HTMLElement | null, deliberate = false, action?: HTMLElement | null) {
  if (!target) return;
  target.focus({ preventScroll: true });
  const title = target.getBoundingClientRect();
  const control = action?.getBoundingClientRect();
  const visible = title.top >= 16 && title.bottom <= window.innerHeight - 16
    && (!control || (control.top >= 16 && control.bottom <= window.innerHeight - 16));
  if (deliberate || !visible) target.scrollIntoView({ block: "start", behavior: "instant" });
}

/** Alternate CSS animation names on content changes, preserving the DOM and focus. */
export function useContentTransition(identity: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.dataset.transition = element.dataset.transition === "a" ? "b" : "a";
  }, [identity]);
  return ref;
}
