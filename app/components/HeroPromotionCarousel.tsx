import {useCallback, useEffect, useState} from 'react';

/** Placeholder imagery — swap for own assets or storefront metafields. */
const PROMO_SLIDES = [
  {
    id: 'phone',
    title: 'Smart Phones',
    subtitle: 'Best iPhone Collection Starting $280',
    src: 'slider-1.webp',
    alt: 'Smartphone held in hand on a colourful background',
  },
  {
    id: 'scooter',
    title: 'E-Bikes & Scooters',
    subtitle: 'Ride further',
    src: 'slider-2.webp',
    alt: 'Electric scooter parked outdoors',
  },
  {
    id: 'ebike',
    title: 'Drones',
    subtitle: 'Ride further',
    src: 'slider-3.webp',
    alt: 'Electric bicycle on a scenic path',
  },
] as const;

const ROTATE_MS = 7000;

export function HeroPromotionCarousel() {
  const [active, setActive] = useState(0);

  const goNext = useCallback(() => {
    setActive((i) => (i + 1) % PROMO_SLIDES.length);
  }, []);

  useEffect(() => {
    const id = window.setInterval(goNext, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [goNext]);

  return (
    <section
      className="mx-auto w-full max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10 lg:pb-14"
      aria-roledescription="carousel"
      aria-label="Promotion highlights"
    >
      <div className="relative aspect-[21/10] overflow-hidden rounded-2xl bg-gray-100 shadow-sm sm:aspect-[21/9] lg:aspect-[21/8] dark:bg-gray-800">
        {PROMO_SLIDES.map((slide, i) => (
          <div
            key={slide.id}
            aria-hidden={i !== active}
            className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
              i === active
                ? 'z-10 opacity-100'
                : 'pointer-events-none z-0 opacity-0'
            }`}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              decoding="async"
              className="size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 lg:px-14">
              <span className="block text-4xl font-semibold tracking-wide text-white/90 uppercase drop-shadow md:text-4xl">
                Spotlight
              </span>
              <h2 className="mt-1 max-w-md text-balance text-2xl font-bold text-white drop-shadow md:text-5xl">
                {slide.title}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-white/90 md:text-base">
                {slide.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div
        className="mt-5 flex justify-center gap-2"
        role="group"
        aria-label="Promotion slides"
      >
        {PROMO_SLIDES.map((slide, i) => {
          const isCurrent = i === active;
          return (
            <button
              key={slide.id}
              type="button"
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`${slide.title}, slide ${i + 1} of ${PROMO_SLIDES.length}`}
              onClick={() => setActive(i)}
              className={`h-2.5 shrink-0 rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                isCurrent
                  ? 'w-9 bg-indigo-600 dark:bg-indigo-500'
                  : 'w-2.5 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
