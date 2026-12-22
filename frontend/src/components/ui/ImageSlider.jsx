import React, { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, A11y } from "swiper/modules";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import "swiper/css";
import "swiper/css/effect-fade";

const SLIDE_DURATION = 5000;

export default function ImageSlider({ slides = [], label }) {
  const navigate = useNavigate();
  const swiperRef = useRef(null);
  const barsRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!slides.length) return null;

  const hasMultiple = slides.length > 1;

  // Updates the bar through a CSS variable, so React doesn't re-render every frame
  const setProgress = (value) => {
    barsRef.current?.style.setProperty("--progress", value);
  };

  return (
    <section className="relative bg-[#252525]" role="region" aria-label={label}>
      <Swiper
        modules={[Autoplay, EffectFade, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={800}
        loop={hasMultiple}
        autoplay={
          hasMultiple
            ? {
                delay: SLIDE_DURATION,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        onSlideChange={(swiper) => {
          setProgress(0);
          setActiveIndex(swiper.realIndex);
        }}
        onAutoplayTimeLeft={(_, __, remaining) => {
          setProgress(Math.min(Math.max(1 - remaining, 0), 1));
        }}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.id ?? `${slide.eyebrow}-${index}`}>
            <article className="relative h-[400px] overflow-hidden sm:h-[500px] lg:h-[540px]">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="absolute inset-0 h-full w-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
                draggable={false}
              />

              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />

              <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 sm:px-10 lg:px-16">
                <div className="max-w-xl text-white">
                  {slide.eyebrow && (
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
                      {slide.eyebrow}
                    </p>
                  )}

                  <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                    {slide.title}
                    {slide.highlight && (
                      <span className="block text-[#ffcedd]">
                        {slide.highlight}
                      </span>
                    )}
                  </h1>

                  {slide.description && (
                    <p className="mt-4 max-w-lg text-base leading-7 text-white/80 sm:text-lg">
                      {slide.description}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate(slide.to)}
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-[#fff0f4]"
                  >
                    {slide.action}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Slim progress bars */}
      {hasMultiple && (
        <div
          ref={barsRef}
          className="absolute inset-x-0 bottom-3 z-10 mx-auto flex max-w-7xl gap-2 px-6 sm:px-10 lg:px-16"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id ?? index}
              type="button"
              onClick={() => swiperRef.current?.slideToLoop(index)}
              className="group flex h-6 flex-1 items-center"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
            >
              <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/30 transition group-hover:bg-white/50">
                <span
                  className="block h-full w-full origin-left bg-white"
                  style={{
                    transform:
                      index === activeIndex
                        ? "scaleX(var(--progress, 0))"
                        : "scaleX(0)",
                  }}
                />
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
