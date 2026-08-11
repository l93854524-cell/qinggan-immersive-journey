import Image from "next/image";
import type { RefObject } from "react";
import styles from "./journeyIntro.module.css";

interface IntroHeroProps {
  gatewayRef: RefObject<HTMLElement | null>;
  foregroundRef: RefObject<HTMLImageElement | null>;
  backdropRef: RefObject<HTMLImageElement | null>;
  copyRef: RefObject<HTMLDivElement | null>;
}

export function IntroHero({ gatewayRef, foregroundRef, backdropRef, copyRef }: IntroHeroProps) {
  return (
    <section ref={gatewayRef} className={styles.gatewayTrack} data-canyon-gateway aria-label="穿过峡谷，进入青甘大环线">
      <div className={styles.gatewaySticky}>
        <Image
          ref={backdropRef}
          className={styles.gatewayBackdrop}
          data-gateway-backdrop
          src="/media/intro/danxia-panorama.png"
          alt="夕阳下的张掖七彩丹霞全景"
          fill
          priority
          sizes="100vw"
          unoptimized
        />
        <Image
          ref={foregroundRef}
          className={styles.gatewayForeground}
          data-gateway-foreground
          src="/media/intro/canyon-gateway-alpha.png"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          unoptimized
        />
        <div ref={copyRef} className={styles.gatewayCopy} data-gateway-copy>
          <h1>
            <span>山河</span>
            <span>深处</span>
          </h1>
          <p>INTO THE VAST NORTHWEST</p>
        </div>
        <p className={styles.gatewayScrollHint} aria-hidden="true">SCROLL TO ENTER</p>
      </div>
    </section>
  );
}
