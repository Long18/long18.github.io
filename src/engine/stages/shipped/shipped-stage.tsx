import type { CSSProperties } from "react";

import { stageCopy } from "../../../content/stage-copy";
import type { ContentSnapshot } from "../../../content/snapshot/build-snapshot";
import { projectCoverSrc } from "../project-cover-src";
import { shippedProjects } from "./shipped-projects";
import type { StageView } from "../stage-view";
import { shippedVars } from "./shipped-vars";

const CREW = ["new_yellow", "new_blue", "new_red"] as const;
const art = (name: string) =>
  `${import.meta.env.BASE_URL}art/dontlookup/${name}.png`;

/** Featured project covers land on a shelf; the crew gathers below; a counter ticks per card. */
export const shippedStage = (snapshot: ContentSnapshot): StageView => {
  const count = shippedProjects(snapshot).length;
  return {
    id: "shipped",
    vars: (t) => shippedVars(t, count),
    hold: (p) => ({ "--hold": p }),
    Component: ({ ctx }) => {
      const copy = stageCopy(ctx.snapshot, ctx.locale, "shipped");
      const projects = shippedProjects(ctx.snapshot);
      return (
        <div className="shipped">
          <span className="shipped__counter ink-pill">
            <span className="ink-label">{copy["game-label"]}</span>
            <span className="shipped__count" />
          </span>
          <div className="shipped__shelf">
            {projects.map((p, i) => {
              const src = projectCoverSrc(p);
              return (
                <div
                  key={p.id}
                  className="shipped__card ink-card"
                  style={{ "--c": `var(--card-${i}, 1)` } as CSSProperties}
                >
                  {src ? (
                    <img className="ink-photo" src={src} alt="" draggable={false} />
                  ) : (
                    <span className="shipped__title">{p.headline}</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="shipped__crew">
            {CREW.map((name) => (
              <img key={name} src={art(name)} alt="" draggable={false} />
            ))}
          </div>
        </div>
      );
    },
  };
};
