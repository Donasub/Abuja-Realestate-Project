"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { unlockVideo } from "./unlock-video";

gsap.registerPlugin(ScrollTrigger);

type Options = {
  src: string;
  /** ScrollTrigger start/end of the scrub; functions are re-read on refresh. */
  start?: string | (() => string);
  end?: string | (() => string);
  /** Defer the download until the section is this close (IntersectionObserver rootMargin). */
  lazyMargin?: string;
  onProgress?: (progress: number) => void;
};

/**
 * Scroll-scrubbed film: scroll progress sets a target time and a ticker
 * lerps toward it (0.14 per frame) so fast wheel-flicks glide instead of
 * stuttering. The films are encoded all-intra, so every seek lands on a
 * keyframe. Returns `ready` once the first frame can be shown.
 */
export function useScrubVideo(
  sectionRef: RefObject<HTMLElement | null>,
  videoRef: RefObject<HTMLVideoElement | null>,
  { src, start = "top top", end = "bottom bottom", lazyMargin, onProgress }: Options,
) {
  const [ready, setReady] = useState(false);
  const progressRef = useRef(onProgress);

  useEffect(() => {
    progressRef.current = onProgress;
  });

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    let duration = 0;
    let target = 0;
    let current = 0;
    let release: (() => void) | null = null;

    const onMeta = () => {
      duration = video.duration || 0;
    };
    const onCanPlay = () => setReady(true);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("canplay", onCanPlay);

    const load = () => {
      if (video.getAttribute("src")) return;
      video.preload = "auto";
      video.src = src;
      release = unlockVideo(video);
    };

    let io: IntersectionObserver | null = null;
    if (lazyMargin) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            load();
            io?.disconnect();
          }
        },
        { rootMargin: lazyMargin },
      );
      io.observe(section);
    } else {
      load();
    }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start,
      end,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (duration) target = self.progress * (duration - 0.06);
        progressRef.current?.(self.progress);
      },
    });

    // Seeking past what has downloaded aborts the fetch and restarts it with a
    // new range request — on a phone that burns data and the film never
    // finishes loading. So while the file is still arriving, the scrub follows
    // the contiguously-buffered stretch from the start; if buffering stalls
    // (some browsers stop preloading), seeks are let through after 1.5s.
    let buffered = 0;
    let grewAt = performance.now();
    const tick = () => {
      if (!duration || video.readyState < 2) return;
      const ranges = video.buffered;
      let end = 0;
      for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= end + 0.25) end = Math.max(end, ranges.end(i));
      }
      if (end > buffered + 0.01) {
        buffered = end;
        grewAt = performance.now();
      }
      const complete = buffered >= duration - 0.1;
      const stalled = performance.now() - grewAt > 1500;
      const goal = complete || stalled ? target : Math.min(target, Math.max(0, buffered - 0.1));
      current += (goal - current) * 0.14;
      if (Math.abs(video.currentTime - current) > 0.005) {
        video.currentTime = current;
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      release?.();
      io?.disconnect();
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("canplay", onCanPlay);
      trigger.kill();
    };
  }, [sectionRef, videoRef, src, start, end, lazyMargin]);

  return ready;
}
