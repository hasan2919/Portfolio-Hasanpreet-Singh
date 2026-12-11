"use client";

import { motion } from "motion/react";

import { cn } from "@/lib/utils";

/* =========================================
   SPLIT 3D TEXT
   Letters flip up from a 3D plane, staggered.
   Screen readers get the plain text via the
   parent heading's aria-label; the split letters
   are aria-hidden. Words never break mid-word.
========================================= */

export function Split3D({
  text,
  delay = 0,
  className,
  letterClassName,
}: {
  text: string;
  delay?: number;
  className?: string;
  letterClassName?: string;
}) {
  const words = text.split(" ");
  let index = 0;

  return (
    <span aria-hidden="true" className={cn("block [perspective:900px]", className)}>
      {words.map((word, wordIndex) => (
        <span key={`${word}-${wordIndex}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((letter) => {
            const letterDelay = delay + index++ * 0.028;

            return (
              <motion.span
                key={`${letter}-${letterDelay}`}
                data-animate=""
                className={cn(
                  "inline-block origin-[50%_100%] [backface-visibility:hidden]",
                  letterClassName
                )}
                initial={{ opacity: 0, rotateX: -95, y: "0.35em" }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                transition={{
                  duration: 0.9,
                  delay: letterDelay,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {letter}
              </motion.span>
            );
          })}
          {wordIndex < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </span>
  );
}
