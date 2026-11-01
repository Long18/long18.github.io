// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith(".css") ? [`${dir}/${e.name}`] : [],
  );
}
const sheets: Record<string, string> = Object.fromEntries(
  walk("src").map((p) => [p, readFileSync(p, "utf8") as string]),
);

/** tokens.css owns every value; fonts.css owns the @font-face rules. */
const owners = /\/(tokens|fonts)\.css$/;
const files = Object.entries(sheets).filter(([path]) => !owners.test(path));

function offenders(pattern: RegExp): string[] {
  return files
    .filter(([, css]) => pattern.test(css.replace(/\/\*[\s\S]*?\*\//g, "")))
    .map(([path]) => path);
}

describe("one style system", () => {
  it("finds the stylesheets", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("keeps hex and rgb colours in tokens.css", () => {
    expect(offenders(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)).toEqual([]);
  });

  it("keeps cubic-bezier curves in tokens.css", () => {
    expect(offenders(/cubic-bezier\(/)).toEqual([]);
  });

  it("keeps font families in tokens.css", () => {
    expect(offenders(/font-family:\s*(?!var\()\S/)).toEqual([]);
  });
});

describe("tokens.css motion", () => {
  const tokens: string = readFileSync("src/styles/tokens.css", "utf8");
  it("names the curves and page durations the sheets use", () => {
    for (const name of [
      "--ease-expo",
      "--duration-page-out",
      "--duration-page-in",
      "--duration-fly",
      "--duration-beat-in",
      "--font-mono",
    ]) {
      expect(tokens).toContain(`${name}:`);
    }
  });
});
