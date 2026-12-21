"use client";

import { useEffect, useState } from "react";

/**
 * The width the page has to lay out in, in CSS pixels. The text-size setting zooms the whole app, so a 1440px window at the
 * largest text size only has about 960px of room; media queries do not know that, so layouts that depend on width ask here.
 * It is 0 until the first paint, so it never mismatches the server render.
 */
export function useEffectiveWidth() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const read = () => {
      const root = document.querySelector<HTMLElement>("[data-mobic]");
      const z = parseFloat(root?.style.getPropertyValue("--zoom") || "1") || 1;
      setW(Math.round(window.innerWidth / z));
    };
    read();
    window.addEventListener("resize", read);
    const root = document.querySelector("[data-mobic]");
    const mo = root ? new MutationObserver(read) : null;
    if (root) mo?.observe(root, { attributes: true, attributeFilter: ["style"] });
    return () => {
      window.removeEventListener("resize", read);
      mo?.disconnect();
    };
  }, []);
  return w;
}

/** True when there is at least `px` CSS pixels of room (see useEffectiveWidth). */
export function useMinWidth(px: number) {
  return useEffectiveWidth() >= px;
}
