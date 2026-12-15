import { useEffect, useState } from "react";

const useScrollFade = () => {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [showFade, setShowFade] = useState(false);

  useEffect(() => {
    if (!viewport) return;

    const update = () => {
      setShowFade(
        viewport.scrollTop + viewport.clientHeight < viewport.scrollHeight - 1,
      );
    };

    const observer = new ResizeObserver(update);
    if (viewport.firstElementChild)
      observer.observe(viewport.firstElementChild);
    viewport.addEventListener("scroll", update, { passive: true });
    update();

    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", update);
    };
  }, [viewport]);

  return { viewportRef: setViewport, showFade };
};

export default useScrollFade;
