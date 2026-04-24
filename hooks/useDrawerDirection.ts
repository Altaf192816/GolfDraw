"use client";

import { useEffect, useState } from "react";

export function useDrawerDirection(): "right" | "bottom" {
  const [direction, setDirection] = useState<"right" | "bottom">("bottom");

  useEffect(() => {
    function update() {
      setDirection(window.innerWidth >= 1024 ? "right" : "bottom");
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return direction;
}
