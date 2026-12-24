"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const AUTO_ADVANCE_MS = 6000;
const SWIPE_THRESHOLD_PX = 45;
const HERO_SIZES =
  "(max-width: 639px) calc(100vw - 2.5rem), (max-width: 1023px) calc(100vw - 4rem), (max-width: 1279px) 52vw, 650px";

/**
 * Touch browsers fire emulated mouse events on tap (the same mechanism that
 * makes `:hover` stick on mobile), so a tap on the carousel would otherwise
 * pause autoplay until the next tap elsewhere. Only hover-capable pointers
 * get the hover pause.
 */
const canHover = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

const slides = [
  {
    src: "/images/donor-hero.jpg",
    alt: "A donor giving blood with support from a healthcare professional",
  },
  {
    src: "/images/carousel/platelet-donation.jpg",
    alt: "A donor giving platelets through an apheresis machine",
  },
  {
    src: "/images/carousel/madrid-blood-drive.jpg",
    alt: "People lining up to donate blood at a mobile donation bus in Madrid",
  },
  {
    src: "/images/carousel/donated-blood-bags.jpg",
    alt: "Labelled bags of donated blood collected for testing",
  },
  {
    src: "/images/carousel/give-life-campaign.jpg",
    alt: "A child holding a Give Life sign at a blood donation campaign",
  },
  {
    src: "/images/carousel/beijing-blood-drive.jpg",
    alt: "A voluntary blood donation station on a Beijing street",
  },
];

/**
 * Homepage hero image carousel: 6 blood donation photos with a 6s
 * auto-advance, slide transition, prev/next controls, pagination dots and
 * touch swipe. The first image loads eagerly; the rest lazy-load.
 */
export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const count = slides.length;

  const goTo = (next: number) => {
    setIndex(((next % count) + count) % count);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [paused, index, count]);

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const deltaX = event.changedTouches[0].clientX - start.x;
    const deltaY = event.changedTouches[0].clientY - start.y;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }
    goTo(deltaX < 0 ? index + 1 : index - 1);
  };

  return (
    <div
      className="absolute inset-0 touch-pan-y overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label="Blood donation stories"
      onMouseEnter={() => {
        if (canHover()) setPaused(true);
      }}
      onMouseLeave={() => {
        if (canHover()) setPaused(false);
      }}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      onTouchStart={(event) => {
        touchStart.current = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
        };
      }}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full w-full transition-transform duration-700 ease-in-out"
        style={{
          transform: `translateX(-${index * 100}%)`,
          transitionDuration: reducedMotion ? "0ms" : undefined,
        }}
      >
        {slides.map((slide, slideIndex) => {
          // Clipped, off-screen slides don't trigger native lazy loading, so
          // preload the neighbours of the active slide to avoid a blank frame
          // when the track slides them into view.
          const adjacent =
            slideIndex === index ||
            slideIndex === (index + 1) % count ||
            slideIndex === (index - 1 + count) % count;
          return (
            <div
              key={slide.src}
              className="relative h-full w-full shrink-0"
              aria-hidden={slideIndex !== index}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                draggable={false}
                loading={adjacent ? "eager" : "lazy"}
                fetchPriority={slideIndex === index ? "high" : "auto"}
                sizes={HERO_SIZES}
                className="object-cover object-center"
              />
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="absolute left-3 top-1/2 z-30 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur transition hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        aria-label="Previous slide"
        onClick={() => goTo(index - 1)}
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="absolute right-3 top-1/2 z-30 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur transition hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        aria-label="Next slide"
        onClick={() => goTo(index + 1)}
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>

      <div
        className="absolute right-3 top-3 z-30 flex items-center gap-2 rounded-full bg-black/30 px-3 py-2 backdrop-blur"
        role="group"
        aria-label="Choose a slide"
      >
        {slides.map((slide, slideIndex) => (
          <button
            key={slide.src}
            type="button"
            className={`size-2.5 rounded-full transition ${
              slideIndex === index
                ? "bg-white"
                : "bg-white/45 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${slideIndex + 1}`}
            aria-current={slideIndex === index ? "true" : undefined}
            onClick={() => goTo(slideIndex)}
          />
        ))}
      </div>
    </div>
  );
}
