/* Shared ComposeUI tactile concentric-bevel surface tokens for showcase widgets. */

export const appleSurface =
  "bevel-frame-inner w-full rounded-[18px] text-zinc-900 dark:text-zinc-100";

export const appleOuter =
  "bevel-frame-outer w-full rounded-[22px] p-1";

export const appleMuted =
  "text-zinc-500 dark:text-zinc-400";

export const appleButton =
  "bevel-btn cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-zinc-700 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 motion-safe:transition-transform motion-safe:active:scale-[0.97] dark:text-zinc-200 dark:focus-visible:ring-white/25";

export const appleSegmented =
  "bevel-well inline-flex max-w-full overflow-x-auto rounded-[11px] p-0.5";

export const appleSegment =
  "shrink-0 cursor-pointer rounded-[9px] px-2.5 py-1 text-xs font-medium text-zinc-500 outline-none motion-safe:transition-all aria-pressed:bg-white aria-pressed:text-zinc-950 aria-pressed:shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:text-zinc-400 dark:aria-pressed:bg-zinc-800 dark:aria-pressed:text-zinc-50";

export const applePopup =
  "bevel-frame-outer z-50 max-w-[calc(100vw-1.5rem)] rounded-[18px] p-1 text-zinc-900 shadow-xl outline-none motion-safe:animate-[apple-popup-in_180ms_cubic-bezier(.22,1,.36,1)_both] dark:text-zinc-100";

export const applePopupInner =
  "bevel-menu-panel rounded-[14px] p-1";

export const applePopupMotion =
  "@keyframes apple-popup-in { from { opacity: 0; transform: scale(0.97) translateY(-2px); } to { opacity: 1; transform: scale(1) translateY(0); } }";

export const appleMenuRow =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-xs outline-none transition-colors hover:bg-black/[0.045] data-highlighted:bg-black/[0.06] focus-visible:bg-black/[0.06] dark:hover:bg-white/[0.06] dark:data-highlighted:bg-white/[0.09] dark:focus-visible:bg-white/[0.09]";
