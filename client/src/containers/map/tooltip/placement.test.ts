import { describe, expect, it } from "vitest";
import { getPopupPlacement } from "@/containers/map/tooltip/placement";

const map = { width: 1198, height: 651, insetLeft: 480 };
const tall = { width: 320, height: 450 };
const short = { width: 320, height: 72 };

describe("getPopupPlacement", () => {
  it("opens on the side with more room and caps the height when neither side fits", () => {
    expect(
      getPopupPlacement({ point: { x: 804, y: 427 }, map, content: tall }),
    ).toEqual({ anchor: "bottom", maxHeight: 403 });
  });

  it("opens below the point when there is no room above", () => {
    expect(
      getPopupPlacement({ point: { x: 804, y: 60 }, map, content: short })
        .anchor,
    ).toBe("top");
  });

  it("opens to the right of a point next to the sidebar", () => {
    expect(
      getPopupPlacement({ point: { x: 520, y: 400 }, map, content: short })
        .anchor,
    ).toBe("bottom-left");
  });

  it("opens to the left of a point next to the right edge", () => {
    expect(
      getPopupPlacement({ point: { x: 1150, y: 400 }, map, content: short })
        .anchor,
    ).toBe("bottom-right");
  });
});
