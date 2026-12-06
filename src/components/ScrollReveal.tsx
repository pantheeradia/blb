"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  className?: string;
}

export function useScrollReveal<T extends HTMLElement>() {
  const [element, setElement] = useState<T | null>(null);
  const ref = useCallback((node: T | null) => setElement(node), []);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRevealed(true);
        observer.disconnect();
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return [
    ref,
    cn("scroll-reveal", revealed ? "scroll-revealed" : "scroll-reveal-pending"),
  ] as const;
}

export function ScrollReveal({ children, className = "" }: Props) {
  const [ref, revealClass] = useScrollReveal<HTMLDivElement>();

  return (
    <div ref={ref} className={cn(revealClass, className)}>
      {children}
    </div>
  );
}
