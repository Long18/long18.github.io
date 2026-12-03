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

/** tokens.css owns every value (scene-tokens.css the `three` colours); fonts.css owns the @font-face rules. */
const owners = /\/(tokens|scene-tokens|fonts)\.css$/;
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
      "--duration-fly",
      "--duration-curtain",
      "--font-mono",
    ]) {
      expect(tokens).toContain(`${name}:`);
    }
  });
});

describe("display font", () => {
  const tokens: string = readFileSync("src/styles/tokens.css", "utf8");
  const fonts: string = readFileSync("src/styles/fonts.css", "utf8");
  it("is Fraunces in tokens, @font-face and the canvas stack", () => {
    expect(tokens).toMatch(/--font-display:\s*'Fraunces Variable'/);
    expect(fonts.match(/font-family: 'Fraunces Variable'/g)).toHaveLength(3);
    expect(readFileSync("src/engine/world/display-font.ts", "utf8")).toContain('"Fraunces Variable"');
  });
  it("ships its licence and no Hobeaux file", () => {
    expect(readFileSync("public/fonts/LICENSE-fraunces.txt", "utf8")).toContain("SIL Open Font License");
    expect(readdirSync("public/fonts").filter((f: string) => /hobeaux/i.test(f))).toEqual([]);
  });
});

describe("inline styles", () => {
  function walkTsx(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
      e.isDirectory() ? walkTsx(`${dir}/${e.name}`) : e.name.endsWith(".tsx") ? [`${dir}/${e.name}`] : [],
    );
  }
  it("name font families through tokens in the admin, plain and panel components", () => {
    const offenders = ["src/admin", "src/plain", "src/panels", "src/hud"]
      .flatMap(walkTsx)
      .filter((path) => /fontFamily:\s*['"`](?!var\()/.test(readFileSync(path, "utf8") as string));
    expect(offenders).toEqual([]);
  });
});
