"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * Full-screen writing on phones for the admin (socials captions, newsletter text blocks). Ported from the personal
 * site's LinkedIn composer, with one addition: the field can be a textarea OR a contentEditable (the newsletter's
 * rich text), so the caret is found from the selection when it is not a textarea.
 */

/** Distance from the top of a textarea's content to the caret's line (a hidden copy of the text measures it). */
function textareaCaretTop(el: HTMLTextAreaElement): number {
  const cs = getComputedStyle(el);
  const m = document.createElement("div");
  m.style.cssText = "position:fixed;left:-9999px;top:0;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;box-sizing:border-box;";
  m.style.width = `${el.clientWidth}px`;
  m.style.font = cs.font;
  m.style.letterSpacing = cs.letterSpacing;
  m.style.padding = cs.padding;
  m.textContent = el.value.slice(0, el.selectionEnd ?? el.value.length);
  const mark = document.createElement("span");
  mark.textContent = "|";
  m.appendChild(mark);
  document.body.appendChild(m);
  const top = mark.offsetTop;
  m.remove();
  return top;
}

/** The same for a contentEditable: the selection's own box, measured against the element's content. */
function editableCaretTop(el: HTMLElement): number | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) return null;
  const range = sel.getRangeAt(0).cloneRange();
  range.collapse(false);
  let rect: DOMRect | undefined = range.getClientRects()[0];
  if (!rect || (rect.height === 0 && rect.top === 0)) {
    const node = range.endContainer;
    const host = node.nodeType === 1 ? (node as HTMLElement) : node.parentElement;
    rect = host?.getBoundingClientRect();
  }
  if (!rect) return null;
  return rect.top - el.getBoundingClientRect().top + el.scrollTop;
}

const phone = () =>
  window.matchMedia("(pointer: coarse) and (max-width: 900px), (pointer: coarse) and (max-height: 500px)").matches;

/** How much shorter than its full height the visible area must be to count as "the keyboard is up". */
const KEYBOARD = 120;

/**
 * Tapping into the text opens it full screen. It is the same element the whole time, only its box changes, so the
 * caret, the selection, undo and the keyboard all carry on. The box follows the visual viewport, so it always ends at
 * the top of the keyboard, and the caret's line is kept in view.
 *
 * Putting the keyboard away leaves it (the tick on iOS). That takes two signals together: the text has lost focus AND
 * a keyboard that was up has gone. Either one alone is something else: a hardware keyboard, an emoji or dictation
 * swap, a paste menu, the opening animation. Rotating starts the measurement again, and after switching apps it stays
 * open until the text is tapped again, because iOS drops the keyboard by itself then.
 *
 * The element must sit inside an ancestor with the class `wr`; that ancestor is the box that goes full screen.
 */
export function useWriter(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const [full, setFull] = useState(false);
  const barTap = useRef(0);
  const scrollY = useRef(0);

  const showCaret = useCallback(() => {
    const el = ref.current;
    if (!el || document.activeElement !== el) return;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 26;
    const top = el instanceof HTMLTextAreaElement ? textareaCaretTop(el) : editableCaretTop(el);
    if (top === null) return;
    const room = el.clientHeight;
    if (top + line * 2 > el.scrollTop + room) el.scrollTop = top + line * 2 - room;
    else if (top < el.scrollTop + line * 0.5) el.scrollTop = Math.max(0, top - line);
  }, [ref]);

  const open = useCallback(() => {
    if (!enabled || !phone()) return;
    scrollY.current = window.scrollY;
    setFull(true);
  }, [enabled]);
  const close = useCallback(() => {
    ref.current?.blur();
    setFull(false);
  }, [ref]);
  /** Spread on the writer's own bars and toolbar: touching them must not count as leaving the text. */
  const bar = {
    onPointerDown: (e: { preventDefault: () => void }) => {
      barTap.current = Date.now();
      e.preventDefault();
    },
  };

  useEffect(() => {
    if (!enabled) setFull(false);
  }, [enabled]);

  useEffect(() => {
    const el = ref.current;
    const box = el?.closest<HTMLElement>(".wr");
    if (!full || !el || !box) return;
    const vv = window.visualViewport;
    let raf = 0;
    let check: ReturnType<typeof setTimeout> | undefined;
    const late: ReturnType<typeof setTimeout>[] = [];
    const height = () => vv?.height ?? window.innerHeight;
    // The tallest the visible area has been at this width is its height without a keyboard.
    let tallest = Math.max(height(), window.innerHeight);
    let width = window.innerWidth;
    let seen = false; // a keyboard has been up since the writer opened
    let away = false; // came back from another app and hasn't tapped the text yet
    let turned = 0;

    const fit = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        tallest = Math.max(height(), window.innerHeight);
        turned = Date.now();
      }
      tallest = Math.max(tallest, height());
      const up = tallest - height() > KEYBOARD;
      if (up) seen = true;
      box.style.top = `${vv?.offsetTop ?? 0}px`;
      // Size to the real visible width too, so page overflow can never widen the overlay.
      box.style.left = `${vv?.offsetLeft ?? 0}px`;
      box.style.right = "auto";
      box.style.width = `${vv?.width ?? window.innerWidth}px`;
      box.style.height = `${height()}px`;
      box.classList.toggle("is-typing", up);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(showCaret);
      if (!up) leaveSoon();
    };
    // iOS reports the last step of the keyboard's animation late, or not at all, so look again once it has settled.
    const fitLate = () => {
      fit();
      late.push(setTimeout(fit, 120), setTimeout(fit, 360), setTimeout(fit, 700));
    };
    const leaveSoon = () => {
      clearTimeout(check);
      check = setTimeout(() => {
        const keyboardGone = seen && tallest - height() <= KEYBOARD;
        const left = document.activeElement !== el;
        // A dialog opened from inside the writer (adding a link) takes focus on purpose; stay put until it closes.
        if (document.querySelector('[role="dialog"]')) return;
        if (!keyboardGone || !left || away || document.hidden || !document.hasFocus()) return;
        if (Date.now() - turned < 900 || Date.now() - barTap.current < 500) return leaveSoon();
        setFull(false);
      }, 260);
    };
    const onBlur = () => {
      fitLate();
      leaveSoon();
    };
    const onFocus = () => {
      away = false;
      fitLate();
    };
    const onHide = () => {
      if (document.hidden) away = true;
      else fitLate();
    };
    const onInput = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(showCaret);
    };

    fitLate();
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", fitLate);
    el.addEventListener("blur", onBlur);
    el.addEventListener("focus", onFocus);
    el.addEventListener("input", onInput);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      late.forEach(clearTimeout);
      clearTimeout(check);
      cancelAnimationFrame(raf);
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
      window.removeEventListener("orientationchange", fitLate);
      el.removeEventListener("blur", onBlur);
      el.removeEventListener("focus", onFocus);
      el.removeEventListener("input", onInput);
      document.removeEventListener("visibilitychange", onHide);
      box.style.top = box.style.height = box.style.left = box.style.right = box.style.width = "";
      box.classList.remove("is-typing");
      // iOS can leave the page nudged up after the keyboard. Put it back where the editor was, not at the top.
      window.scrollTo(0, scrollY.current);
      // Back in the editor, the editor's own save button (marked data-writer-save) must be reachable: bring it into
      // view if it is off screen. Editors with a sticky save bar have nothing marked and are already fine.
      const save = box.closest("form")?.querySelector<HTMLElement>("[data-writer-save]");
      if (save) {
        const r = save.getBoundingClientRect();
        const vh = window.visualViewport?.height ?? window.innerHeight;
        if (r.bottom > vh || r.top < 0) save.scrollIntoView({ block: "nearest" });
      }
    };
  }, [full, ref, showCaret]);

  return { full, open, close, bar, showCaret };
}
