"use client";

import { useEffect, useRef, useState } from "react";

/** Measure the reading area after the sidebar, margins and text zoom. */
export function useMinWidth(px: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= px));
    observer.observe(el);
    return () => observer.disconnect();
  }, [px]);
  return { ref, wide };
}
