"use client";

import { useState } from "react";

export function usePhotoSelection(length: number) {
  const [lockedIndex, setLockedIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const activeIndex = previewIndex ?? lockedIndex;
  const move = (direction: -1 | 1) => {
    const next = Math.min(length - 1, Math.max(0, activeIndex + direction));
    setPreviewIndex(null);
    setLockedIndex(next);
    return next;
  };
  return { activeIndex, lockedIndex, preview: setPreviewIndex, clearPreview: () => setPreviewIndex(null), lock: (index: number) => { setPreviewIndex(null); setLockedIndex(index); }, move };
}
