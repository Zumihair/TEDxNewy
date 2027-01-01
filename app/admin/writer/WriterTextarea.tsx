"use client";

import { useRef, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useCanEdit } from "../EditContext";
import { useWriter } from "./useWriter";
import { WriterBar, WriterFoot } from "./WriterBars";

/**
 * A long-text textarea that grows with its content (same trick as AutoGrowTextarea) and, on phones, opens full screen
 * when tapped. Desktop is the plain grow-to-fit textarea.
 *
 * `mid` is the count and save state shown in the slim bar; `save` is the editor's own save button, if it maps cleanly.
 */
export default function WriterTextarea({
  minRows = 3,
  maxHeightPx = 480,
  className = "",
  value,
  enabled = true,
  mid,
  save,
  doneLabel = "Back to the post",
  ...rest
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value"> & {
  value: string;
  minRows?: number;
  maxHeightPx?: number;
  enabled?: boolean;
  mid: ReactNode;
  save?: ReactNode;
  doneLabel?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const canEdit = useCanEdit(); // a view-only sign-in has nothing to save, so no full-screen writer
  const writer = useWriter(ref, enabled && canEdit && !rest.readOnly && !rest.disabled);
  const fieldCls = `${className} wr-text col-start-1 row-start-1`;

  return (
    <div className={`wr ${writer.full ? "wr--full" : ""}`}>
      {writer.full && <WriterBar bar={writer.bar} onDone={writer.close} mid={mid} save={save} />}
      <div className="grid wr__grow" style={{ maxHeight: maxHeightPx, overflowY: "auto" }}>
        <textarea
          {...rest}
          ref={ref}
          value={value}
          rows={minRows}
          onFocus={(e) => {
            rest.onFocus?.(e);
            writer.open();
          }}
          className={`${fieldCls} resize-none overflow-hidden`}
          style={{ minHeight: `${minRows * 1.6}em` }}
        />
        <div
          aria-hidden
          className={`${fieldCls} invisible select-none whitespace-pre-wrap break-words`}
          style={{ minHeight: `${minRows * 1.6}em` }}
        >
          {value + " "}
        </div>
      </div>
      {writer.full && <WriterFoot bar={writer.bar} onDone={writer.close} label={doneLabel} save={save} />}
    </div>
  );
}
