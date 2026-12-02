import { Fragment } from "react";

/**
 * Text the crew types out: every glyph is its own span so the cursor can
 * reveal it and sit after it. Spaces stay plain text so lines wrap normally.
 */
export function T({ s }: { s: string }) {
  return (
    <>
      {Array.from(s).map((ch, i) =>
        ch === " " ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span key={i} className="ch" aria-hidden="true">
            {ch}
          </span>
        ),
      )}
    </>
  );
}
