import type { RefObject } from "react";
import { JourneyExperience } from "@/components/journey/JourneyExperience";

interface DayOneSceneProps {
  active: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function DayOneScene({ active, headingRef }: DayOneSceneProps) {
  const dayOneIdentity = "DAY 01 · 兰州";
  return (
    <section data-active={active} aria-hidden={!active} aria-label={dayOneIdentity}>
      <JourneyExperience headingRef={headingRef} />
    </section>
  );
}
