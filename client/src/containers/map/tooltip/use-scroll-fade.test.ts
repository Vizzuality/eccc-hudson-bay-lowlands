import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import useScrollFade from "@/containers/map/tooltip/use-scroll-fade";

let observerCallback: ResizeObserverCallback = () => {};
const OriginalResizeObserver = globalThis.ResizeObserver;

function setMetrics(
  node: HTMLElement,
  metrics: { scrollHeight?: number; clientHeight?: number; scrollTop?: number },
) {
  for (const [key, value] of Object.entries(metrics)) {
    Object.defineProperty(node, key, { configurable: true, value });
  }
}

function makeViewport(scrollHeight: number, clientHeight: number) {
  const viewport = document.createElement("div");
  viewport.appendChild(document.createElement("div"));
  setMetrics(viewport, { scrollHeight, clientHeight, scrollTop: 0 });
  return viewport;
}

function mount(viewport: HTMLDivElement) {
  const hook = renderHook(() => useScrollFade());
  act(() => hook.result.current.viewportRef(viewport));
  return hook;
}

beforeEach(() => {
  globalThis.ResizeObserver = class {
    constructor(callback: ResizeObserverCallback) {
      observerCallback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  globalThis.ResizeObserver = OriginalResizeObserver;
});

describe("useScrollFade", () => {
  it("shows the fade while content remains below and hides it at the end", () => {
    const viewport = makeViewport(600, 450);
    const { result } = mount(viewport);
    expect(result.current.showFade).toBe(true);

    setMetrics(viewport, { scrollTop: 150 });
    act(() => viewport.dispatchEvent(new Event("scroll")));
    expect(result.current.showFade).toBe(false);
  });

  it("hides the fade when the content fits", () => {
    const { result } = mount(makeViewport(300, 300));
    expect(result.current.showFade).toBe(false);
  });

  it("shows the fade when the content grows after mount", () => {
    const viewport = makeViewport(300, 300);
    const { result } = mount(viewport);
    expect(result.current.showFade).toBe(false);

    setMetrics(viewport, { scrollHeight: 600 });
    act(() => observerCallback([], {} as ResizeObserver));
    expect(result.current.showFade).toBe(true);
  });
});
