"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowsOut, X } from "@phosphor-icons/react";
import type { PublicMedia } from "@/lib/content/public-content";
import { responsiveImageProps } from "@/lib/content/public-image";
import type { Locale } from "@/types/content";
import styles from "./case-study-gallery.module.css";

const LABELS = {
  en: { view: "View image", close: "Close image", previous: "Previous image", next: "Next image", unavailable: "Image unavailable", image: "Image" },
  id: { view: "Lihat gambar", close: "Tutup gambar", previous: "Gambar sebelumnya", next: "Gambar berikutnya", unavailable: "Gambar tidak tersedia", image: "Gambar" },
};

function MediaImage({ media, alt, priority, sizes, unavailable }: { media: PublicMedia; alt: string; priority?: boolean; sizes: string; unavailable: string }) {
  const [failed, setFailed] = useState(false);
  const image = responsiveImageProps(media.url, [480, 640, 960, 1280, 1600]);

  return failed ? <span className={styles.unavailable}>{unavailable}</span> : (
    // The CMS owns the asset URL; preserve the uncropped source and its responsive variants.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

export function CaseStudyGallery({
  media,
  locale,
  projectTitle,
  hero = false,
}: {
  media: readonly PublicMedia[];
  locale: Locale;
  projectTitle: string;
  hero?: boolean;
}) {
  const labels = LABELS[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);
  const gesture = useRef<{ x: number; y: number; time: number; id: number } | null>(null);

  if (!media.length) return null;

  const current = active === null ? null : media[active];
  const describe = (item: PublicMedia, index: number) => item.alt.trim() || item.caption || `${projectTitle}, ${labels.image.toLowerCase()} ${index + 1}`;
  const move = (step: number) => {
    setDirection(step);
    setActive(index => index === null ? null : (index + step + media.length) % media.length);
  };

  return (
    <div className={styles.gallery} data-hero={hero || undefined} data-count={media.length} data-portrait={media.every(item => item.role === "editorial-screenshot-portrait") || undefined} data-mixed={media.length > 1 && media.some(item => item.role === "editorial-screenshot-portrait") && media.some(item => item.role !== "editorial-screenshot-portrait") || undefined}>
      {media.map((item, index) => {
        const name = describe(item, index);
        return (
          <figure className={styles.figure} data-portrait={item.role === "editorial-screenshot-portrait" || undefined} key={item.id}>
            <button
              type="button"
              className={styles.imageButton}
              aria-label={`${labels.view}: ${name}`}
              onClick={event => {
                trigger.current = event.currentTarget;
                const rect = event.currentTarget.getBoundingClientRect();
                const centre = rect.top + rect.height / 2;
                if (centre < 80 || centre > window.innerHeight - 8) {
                  event.currentTarget.scrollIntoView({ block: "center", behavior: "instant" });
                }
                setDirection(0);
                setActive(index);
                dialog.current?.showModal();
              }}
            >
              <MediaImage unavailable={labels.unavailable} media={item} alt={name} priority={hero && index === 0} sizes={hero ? "(min-width: 1440px) 1216px, 95vw" : "(min-width: 1024px) 560px, 95vw"} />
              <span aria-hidden="true" className={styles.expand}><ArrowsOut size={19} /></span>
            </button>
            {item.caption ? <figcaption className={styles.caption}>{item.caption}</figcaption> : null}
          </figure>
        );
      })}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={labels.view}
        onClose={() => {
          gesture.current = null;
          trigger.current?.focus({ preventScroll: true });
        }}
        onKeyDown={event => {
          if (media.length < 2) return;
          if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
          if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
        }}
      >
        <div className={styles.dialogHeader}>
          <span aria-live="polite">{active === null ? "" : `${active + 1} / ${media.length}`}</span>
          <button type="button" className={styles.control} onClick={() => dialog.current?.close()} aria-label={labels.close} autoFocus><X size={23} /></button>
        </div>
        {current && active !== null ? (
          <div className={styles.dialogBody}>
            <div className={styles.dialogImage} data-swipe={media.length > 1 || undefined}
              onPointerDown={event => {
                if (event.pointerType !== "touch" || media.length < 2) return;
                gesture.current = { x: event.clientX, y: event.clientY, time: performance.now(), id: event.pointerId };
              }}
              onPointerCancel={() => { gesture.current = null; }}
              onPointerUp={event => {
                const start = gesture.current;
                gesture.current = null;
                if (!start || event.pointerId !== start.id) return;
                const dx = event.clientX - start.x, dy = event.clientY - start.y;
                const velocity = Math.abs(dx) / Math.max(1, performance.now() - start.time);
                if (Math.abs(dx) > Math.abs(dy) * 1.35 && (Math.abs(dx) >= 52 || (Math.abs(dx) >= 20 && velocity >= .35))) {
                  move(dx < 0 ? 1 : -1);
                }
              }}
            >
              <div key={current.id} className={styles.dialogFrame} data-direction={direction > 0 ? "next" : direction < 0 ? "previous" : "none"}>
              <MediaImage unavailable={labels.unavailable} key={current.id} media={current} alt={describe(current, active)} sizes="90vw" priority />
              </div>
            </div>
            {current.caption ? <p className={styles.dialogCaption}>{current.caption}</p> : null}
          </div>
        ) : null}
        {media.length > 1 ? (
          <div className={styles.dialogNavigation}>
            <button className={styles.control} type="button" aria-label={labels.previous} onClick={() => move(-1)}><ArrowLeft size={22} /></button>
            <button className={styles.control} type="button" aria-label={labels.next} onClick={() => move(1)}><ArrowRight size={22} /></button>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
