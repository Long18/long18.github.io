import type { CSSProperties } from "react";

import { stageCopy } from "../../../content/stage-copy";
import type { ContentSnapshot } from "../../../content/snapshot/build-snapshot";
import { projectCoverSrc } from "../project-cover-src";
import { shippedProjects } from "./shipped-projects";
import type { StageView } from "../stage-view";
import { createShippedCast } from "./shipped-cast";
import { shippedVars } from "./shipped-vars";

/** Featured project covers land on a shelf; the crew gathers below; a counter ticks per card. */
export const shippedStage = (snapshot: ContentSnapshot): StageView => {
  const covers = shippedProjects(snapshot).map(projectCoverSrc);
  const count = covers.length;
  return {
    id: "shipped",
    vars: (t) => shippedVars(t, count),
    hold: (p) => ({ "--hold": p }),
    cast: createShippedCast(covers),
    Component: ({ ctx }) => {
      const copy = stageCopy(ctx.snapshot, ctx.locale, "shipped");
      const projects = shippedProjects(ctx.snapshot);
      return (
        <div className="shipped" data-actor-anchor="field">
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
                  className="shipped__slot"
                  data-actor-anchor={`slot-${i}`}
                  style={
                    {
                      "--c": `var(--card-${i}, 1)`,
                    } as CSSProperties
                  }
                >
                  <div className="shipped__card ink-card">
                    {src ? (
                      <img
                        className="ink-photo"
                        src={src}
                        alt=""
                        draggable={false}
                      />
                    ) : (
                      <span className="shipped__title">{p.headline}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="shipped__crew" data-actor-anchor="crowd" />
        </div>
      );
    },
  };
};
