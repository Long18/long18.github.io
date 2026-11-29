// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DURATIONS } from "../../src/motion/durations";
import { CURVES } from "../../src/motion/ease";
import { followPointer } from "../../src/motion/follow-pointer";
import { flipTransform } from "../../src/motion/flip-rect";
import { prefersReducedMotion } from "../../src/motion/reduced";
import { revealImage } from "../../src/motion/reveal-image";
import { scrambleTo } from "../../src/motion/scramble";
import { revealLines } from "../../src/motion/split-text";

const tokens: string = readFileSync("src/styles/tokens.css", "utf8");

function reduce(on: boolean): void {
  vi.stubGlobal("matchMedia", () => ({ matches: on }));
}

afterEach(() => vi.unstubAllGlobals());

describe("ease curves", () => {
  it("match the --ease tokens in tokens.css", () => {
    const css = { out: "--ease-out", inOut: "--ease-in-out", expo: "--ease-expo" } as const;
    for (const [name, prop] of Object.entries(css)) {
      const m = new RegExp(`${prop}:\\s*cubic-bezier\\(([^)]+)\\)`).exec(tokens);
      expect(m, prop).not.toBeNull();
      expect(m![1]!.split(",").map(Number)).toEqual([...CURVES[name as keyof typeof CURVES]]);
    }
  });
});

describe("durations", () => {
  it("match their --duration tokens in tokens.css", () => {
    const css = { fly: "--duration-fly", floorIntro: "--duration-floor-intro", chipScramble: "--duration-chip-scramble" } as const;
    for (const [name, prop] of Object.entries(css)) {
      const m = new RegExp(`${prop}:\\s*(\\d+)ms`).exec(tokens);
      expect(m, prop).not.toBeNull();
      expect(Number(m![1])).toBe(DURATIONS[name as keyof typeof DURATIONS]);
    }
  });
});

describe("flipTransform", () => {
  it("maps the target box onto the source box", () => {
    const t = flipTransform(
      { left: 100, top: 50, width: 200, height: 100 },
      { left: 0, top: 0, width: 400, height: 400 },
    );
    expect(t).toEqual({ x: 100, y: 50, scaleX: 0.5, scaleY: 0.25 });
  });
});

describe("reduced motion", () => {
  it("is read from the media query", () => {
    reduce(true);
    expect(prefersReducedMotion()).toBe(true);
    reduce(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("jumps scramble to its end text and starts nothing else", () => {
    reduce(true);
    const el = { textContent: "old" } as HTMLElement;
    const stop = scrambleTo(el, "new");
    expect(el.textContent).toBe("new");
    expect(() => stop()).not.toThrow();
  });

  it("leaves lines and images in their end state", () => {
    reduce(true);
    const el = {} as HTMLElement;
    expect(() => revealLines(el)()).not.toThrow();
    expect(() => revealImage(el)()).not.toThrow();
  });
});

describe("followPointer", () => {
  it("jumps the element under reduced motion", () => {
    reduce(true);
    const el = { style: { transform: "" } } as unknown as HTMLElement;
    const follower = followPointer(el, { x: 10, y: 20 });
    follower.move(100, 200);
    expect(el.style.transform).toBe("translate(110px, 220px)");
    expect(() => follower.stop()).not.toThrow();
  });
});
