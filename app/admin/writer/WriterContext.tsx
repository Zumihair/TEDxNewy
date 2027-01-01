"use client";

import { createContext, useContext } from "react";

/**
 * Turns on full-screen writing for the rich text editors inside an editor that provides it (today: the newsletter
 * campaign editor). Without a provider (Quick compose, the welcome flow) the rich text editor behaves exactly as it
 * always has, so the feature reaches only the screens that opted in.
 */
export type WriterContextValue = {
  /** False while the campaign is locked (sending or sent). */
  enabled: boolean;
  /** The editor's own save, shown in the writer bar. */
  save?: { run: () => void; pending: boolean };
  /** "Kept on this device", "Saved", "Not backed up". */
  stateText: string;
};

export const WriterContext = createContext<WriterContextValue | null>(null);
export const useWriterContext = () => useContext(WriterContext);
