/*
 * MIT License
 * 
 * Copyright (c) 2026 ComposeUI
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import { Icon, type IconName } from "./compose-icons";

/**
 * Small UI icons used across the site. They draw from the ComposeUI icon set
 * (components/ui/compose-icons.tsx), so they animate when their link or button is hovered.
 */
interface IconProps {
  className?: string;
  /** Set false for a static icon. */
  animate?: "hover" | "loop" | false;
}

/** The old 16px icons used a 1.5 stroke; 2.25 on the 24 grid keeps the same weight. */
function SiteIcon({ name, className, animate = "hover", strokeWidth = 2.25 }: IconProps & { name: IconName; strokeWidth?: number }) {
  return <Icon name={name} size="1em" strokeWidth={strokeWidth} animate={animate} className={className} />;
}

export function ArrowRightIcon({ className = "h-3.5 w-3.5", animate }: IconProps) {
  return <SiteIcon name="arrow-right" className={className} animate={animate} />;
}

export function ArrowLeftIcon({ className = "h-3.5 w-3.5", animate }: IconProps) {
  return <SiteIcon name="arrow-left" className={className} animate={animate} />;
}

export function ArrowUpRightIcon({ className = "h-3.5 w-3.5", animate }: IconProps) {
  return <SiteIcon name="arrow-up-right" className={className} animate={animate} />;
}

export function ArrowUpIcon({ className = "h-3 w-3", animate }: IconProps) {
  return <SiteIcon name="arrow-up" className={className} animate={animate} />;
}

export function ChevronDownIcon({ className = "h-3 w-3", animate }: IconProps) {
  return <SiteIcon name="chevron-down" className={className} animate={animate} />;
}

export function ChevronRightIcon({ className = "h-3 w-3", animate }: IconProps) {
  return <SiteIcon name="chevron-right" className={className} animate={animate} />;
}

/** `drawn` writes the tick in once when it mounts (for confirmations). */
export function CheckIcon({ className = "h-3 w-3", drawn = false, animate }: IconProps & { drawn?: boolean }) {
  return (
    <SiteIcon
      name="check"
      strokeWidth={2.5}
      className={drawn ? `cicon-drawn ${className}` : className}
      animate={drawn ? false : animate}
    />
  );
}

export function CalendarIcon({ className = "h-3.5 w-3.5", animate }: IconProps) {
  return <SiteIcon name="calendar" strokeWidth={2} className={className} animate={animate} />;
}

export function CornerDownLeftIcon({ className = "h-3 w-3", animate }: IconProps) {
  return <SiteIcon name="corner-down-left" className={className} animate={animate} />;
}
