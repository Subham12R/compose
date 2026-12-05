import Link from "next/link";
import { Children, type ReactNode } from "react";

type Props = {
  href: string;
  label: string;
  children: ReactNode;
  fullCount: number;
  teaserCount?: number;
  grid?: string;
};

export default function GalleryPreview({ href, label, children, fullCount, teaserCount = 1, grid = "" }: Props) {
  const cards = Children.toArray(children);
  const teasers = cards.slice(fullCount, fullCount + teaserCount);

  return (
    <div className="relative">
      <div className={`grid gap-4 [&>*]:min-w-0 ${grid}`}>{cards.slice(0, fullCount)}</div>
      {teasers.length > 0 && (
        <div inert className={`mt-4 grid max-h-44 select-none gap-4 overflow-hidden [mask-image:linear-gradient(to_bottom,black_12%,#000b_42%,#0003_68%,transparent_92%)] [&>*]:min-w-0 ${grid}`}>
          {teasers}
        </div>
      )}
      <div className={teasers.length ? "absolute inset-x-0 bottom-0 grid h-24 place-items-end justify-center pb-4" : "mt-5 flex justify-center"}>
        {teasers.length > 0 && <div aria-hidden="true" className="pointer-events-none absolute inset-0 backdrop-blur-md [mask-image:linear-gradient(to_bottom,transparent,black_45%,transparent_95%)]" />}
        <Link href={href} aria-label={label} className="bevel-btn relative rounded-full px-5 py-2.5 text-sm font-medium">Explore more <span aria-hidden="true">→</span></Link>
      </div>
    </div>
  );
}
