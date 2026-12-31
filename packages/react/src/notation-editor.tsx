"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { NotationAction, NotationController, NotationOperation } from "./notation/controller";

// Match the notation renderer: server markup has no browser layout to measure.
const useDOMEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const labels = {
  promote: "Promote variation",
  delete: "Delete variation",
  comment: "Edit comment",
  annotate: "Annotate move",
} as const;
export interface NotationEditorProps {
  readonly controller: NotationController;
  readonly onSelect: (id: string) => void;
  readonly onAction: (action: NotationAction) => void;
  /** Localized accessible names for the same controlled operations as Notation. */
  readonly actionLabels?: Partial<Record<NotationOperation, string>>;
  readonly menuLabel?: string;
  readonly children: ReactNode;
}
interface OpenMenu {
  id: string;
  revision: string;
  x: number;
  y: number;
  anchor: HTMLElement;
  scheme: string;
  fontSize: string;
}
/** Independently optional anchored context menu. Wrap Notation; its touch/keyboard Actions remain available.
 * No engine, tree mutation, board or PGN parser. Host remains sole revision/authorization authority.
 */
export function NotationEditor({
  controller,
  onSelect,
  onAction,
  actionLabels,
  menuLabel = "Move actions",
  children,
}: NotationEditorProps) {
  const [open, setOpen] = useState<OpenMenu | null>(null);
  const menu = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const active = open && open.revision === controller.revision ? open : null;
  const close = useCallback(
    (restore = true) => {
      if (restore && open) {
        const current = host.current?.querySelector<HTMLElement>(
          `[data-gb-node="${CSS.escape(open.id)}"]`,
        );
        (current ?? (open.anchor.isConnected ? open.anchor : null))?.focus({ preventScroll: true });
      }
      setOpen(null);
    },
    [open],
  );
  const request = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
    const anchor =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-gb-context],[data-gb-node]")
        : null;
    const id = anchor?.dataset["gbContext"] ?? anchor?.dataset["gbNode"];
    if (
      !anchor ||
      !id ||
      !controller.get(id)?.node.operations?.some((op) => controller.action(id, op))
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    const rect = anchor.getBoundingClientRect();
    const pointer = "clientX" in event && (event.clientX !== 0 || event.clientY !== 0);
    const x = pointer ? event.clientX : rect.left,
      y = pointer ? event.clientY : rect.bottom;
    onSelect(id);
    setOpen({
      id,
      revision: controller.revision,
      x,
      y,
      anchor,
      scheme: getComputedStyle(anchor).colorScheme,
      fontSize: getComputedStyle(anchor).fontSize,
    });
  };
  useDOMEffect(() => {
    const el = menu.current;
    if (!active || !el) return;
    const rect = el.getBoundingClientRect();
    el.style.left = `${Math.max(4, Math.min(active.x, window.innerWidth - rect.width - 4))}px`;
    el.style.top = `${Math.max(4, Math.min(active.y, window.innerHeight - rect.height - 4))}px`;
    const focusFirst = () => el.querySelector<HTMLElement>("button")?.focus();
    focusFirst();
    // A collapsed branch can mount a new selected tile and reclaim score
    // focus in its own layout effect. Reclaim only while this menu is open.
    const frame = requestAnimationFrame(() => {
      if (el.isConnected && host.current?.contains(document.activeElement)) focusFirst();
    });
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !el.contains(e.target)) setOpen(null);
    };
    const dismissOnEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    const resize = () => setOpen(null);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", dismissOnEscape, true);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", dismissOnEscape, true);
      window.removeEventListener("resize", resize);
    };
  }, [active, close]);
  const navigate = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button"));
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? items.length - 1
          : (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    e.preventDefault();
    e.stopPropagation();
    items[next]?.focus();
  };
  return (
    <div
      ref={host}
      style={{ minWidth: 0 }}
      onContextMenu={request}
      onKeyDownCapture={(e) => {
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) request(e);
      }}
    >
      {children}
      {active &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menu}
            className="gb-notation-editor-menu"
            role="menu"
            aria-label={menuLabel}
            onKeyDown={navigate}
            style={{
              position: "fixed",
              left: active.x,
              top: active.y,
              zIndex: 1000,
              colorScheme: active.scheme,
              fontFamily: "system-ui, sans-serif",
              fontSize: `max(18px,${active.fontSize})`,
              background: "light-dark(#fff,#1f2936)",
              color: "light-dark(#18222d,#edf2f7)",
              border: "1px solid light-dark(#8594a4,#718092)",
              borderRadius: ".5rem",
              padding: ".25rem",
              boxShadow: "0 6px 24px #0004",
              minWidth: "min(14rem,calc(100vw - 8px))",
              maxWidth: "calc(100vw - 8px)",
            }}
          >
            {(Object.keys(labels) as NotationOperation[]).map((operation) => {
              const action = controller.action(active.id, operation);
              if (!action) return null;
              return (
                <button
                  key={operation}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  style={{
                    display: "block",
                    width: "100%",
                    minHeight: 44,
                    padding: ".45rem .65rem",
                    font: "inherit",
                    textAlign: "start",
                    background: "transparent",
                    color: "inherit",
                    border: 0,
                    borderRadius: ".25rem",
                  }}
                  onClick={() => {
                    close();
                    if (action.revision === controller.revision) onAction(action);
                  }}
                >
                  {actionLabels?.[operation] ?? labels[operation]}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
