"use client";

import type { ReactNode } from "react";

type BarProps = { onPointerDown: (e: { preventDefault: () => void }) => void };

/** The slim top bar of the full-screen writer: Done, the count and save state, and Save when the editor has one. */
export function WriterBar({
  bar,
  onDone,
  mid,
  save,
}: {
  bar: BarProps;
  onDone: () => void;
  mid: ReactNode;
  save?: ReactNode;
}) {
  return (
    <div className="wr__bar" {...bar}>
      <button type="button" className="tx-btn tx-btn--secondary tx-btn--auto" onClick={onDone}>
        Done
      </button>
      <span className="wr__mid">{mid}</span>
      {save}
    </div>
  );
}

/** A second way out at the other end of the screen, for when there is no keyboard on it (a hardware one, or after
 *  switching apps). Whatever iOS does to the top edge, one of the two is always in reach. */
export function WriterFoot({
  bar,
  onDone,
  label,
  save,
}: {
  bar: BarProps;
  onDone: () => void;
  label: string;
  save?: ReactNode;
}) {
  return (
    <div className="wr__foot" {...bar}>
      <button type="button" className="tx-btn tx-btn--secondary tx-btn--auto" onClick={onDone}>
        {label}
      </button>
      {save}
    </div>
  );
}
