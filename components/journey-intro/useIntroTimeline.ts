import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

interface IntroTimelineOptions {
  rootRef: RefObject<HTMLElement | null>;
  gatewayRef: RefObject<HTMLElement | null>;
  copyRef: RefObject<HTMLElement | null>;
  foregroundRef: RefObject<HTMLImageElement | null>;
  backdropRef: RefObject<HTMLImageElement | null>;
  mainRef: RefObject<HTMLElement | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  gridRef: RefObject<HTMLUListElement | null>;
  itemRefs: RefObject<Array<HTMLLIElement | null>>;
  titleRef: RefObject<HTMLHeadingElement | null>;
  descriptionRef: RefObject<HTMLParagraphElement | null>;
}

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useIntroTimeline({
  rootRef,
  gatewayRef,
  copyRef,
  foregroundRef,
  backdropRef,
  mainRef,
  wrapperRef,
  gridRef,
  itemRefs,
  titleRef,
  descriptionRef,
}: IntroTimelineOptions) {
  useGSAP(
    () => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const gateway = gatewayRef.current;
      const foreground = foregroundRef.current;
      const backdrop = backdropRef.current;
      const copy = copyRef.current;
      if (!gateway || !foreground || !backdrop || !copy) return;

      if (reducedMotion) {
        gsap.set([foreground, copy], { autoAlpha: 0 });
        gsap.set(backdrop, { scale: 1 });
        return;
      }

      try {
        const grid = gridRef.current;
        const main = mainRef.current;
        const wrapper = wrapperRef.current;
        const title = titleRef.current;
        const description = descriptionRef.current;
        const items = itemRefs.current.filter((item): item is HTMLLIElement => item !== null);
        if (!grid || !main || !wrapper || !title || !description || items.length !== 12) {
          throw new Error("Sticky grid is not ready");
        }

        const columns = Array.from({ length: 3 }, () => [] as HTMLLIElement[]);
        items.forEach((item, index) => columns[index % 3].push(item));

        const content = title.parentElement;
        if (!content) throw new Error("Sticky grid content is not ready");
        const titleOffsetY = ((content.offsetHeight - title.offsetHeight) / 2 / content.offsetHeight) * 100;
        const descriptionRestY = title.offsetHeight * titleOffsetY / 100;
        gsap.set(title, { yPercent: titleOffsetY });
        gsap.set(description, { autoAlpha: 0, y: descriptionRestY + 16, pointerEvents: "none" });

        const toggleContent = (isVisible: boolean) => {
          gsap.timeline({ defaults: { overwrite: true } })
            .to(
              description,
              {
                autoAlpha: isVisible ? 1 : 0,
                y: isVisible ? descriptionRestY : descriptionRestY + 16,
                duration: 0.45,
                ease: isVisible ? "back.out(1.35)" : "power1.out",
                pointerEvents: isVisible ? "auto" : "none",
              },
              0,
            );
        };
        gsap
          .timeline({
            scrollTrigger: {
              trigger: gateway,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to(copy, { autoAlpha: 0, yPercent: -8, duration: 0.22, ease: "power1.out" }, 0)
          .to(backdrop, { scale: 1.06, duration: 1, ease: "none" }, 0)
          .to(foreground, { scale: 4, transformOrigin: "55% 55%", duration: 1, ease: "none" }, 0)
          .to(foreground, { autoAlpha: 0, duration: 0.12, ease: "none" }, 0.88);

        gsap.from(wrapper, {
          yPercent: -100,
          ease: "none",
          scrollTrigger: {
            trigger: main,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });

        gsap.from(title, {
          autoAlpha: 0,
          duration: 0.7,
          ease: "power1.out",
          scrollTrigger: {
            trigger: main,
            start: "top 57%",
            toggleActions: "play none none reset",
          },
        });

        const viewportHeight = window.innerHeight;
        const distance = (viewportHeight - (viewportHeight - grid.offsetHeight) / 2) * 1.2;
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: main,
            start: "top 25%",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        columns.forEach((column, columnIndex) => {
          const fromTop = columnIndex % 2 === 0;
          const entranceDistance = distance * (fromTop ? -1 : 1.12);
          gsap.set(column, { y: entranceDistance });
          timeline.to(
            column,
            {
              y: 0,
              stagger: { each: 0.06, from: fromTop ? "end" : "start" },
              ease: "power1.inOut",
            },
            "grid-reveal",
          );
        });

        timeline
          .to(grid, { scale: 2.05, duration: 1, ease: "power3.inOut" }, "-=0.6")
          .to(columns[0], { xPercent: -40, duration: 1, ease: "power3.inOut" }, "<")
          .to(columns[2], { xPercent: 40, duration: 1, ease: "power3.inOut" }, "<")
          .to(
            columns[1],
            {
              yPercent: (index) => (index < Math.floor(columns[1].length / 2) ? -1 : 1) * 40,
              duration: 0.5,
              ease: "power1.inOut",
            },
            "-=0.5",
          )
          .call(
            () => toggleContent((timeline.scrollTrigger?.direction ?? 1) === 1),
            [],
            "-=0.32",
          );

      } catch {}
    },
    { scope: rootRef },
  );
}
