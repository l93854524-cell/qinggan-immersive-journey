import type { RefObject } from "react";
import { JourneyExperience } from "@/components/journey/JourneyExperience";

interface DayOneSceneProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function DayOneScene({ headingRef }: DayOneSceneProps) {
  const dayOneIdentity = "DAY 01 · 兰州";
  return (
    <section data-downstream-journey aria-label={dayOneIdentity}>
      <JourneyExperience headingRef={headingRef} />
    </section>
  );
}
