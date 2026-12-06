import { Button } from "@/components/ui/button";
import { createIcon } from "@/components/ui/compose-icons";

const ArrowUpRight = createIcon("arrow-up-right", { strokeWidth: 2 });

const ButtonWithIconDemo = () => {
  return (
    <Button type="button" className="group relative isolate h-12 w-fit cursor-pointer overflow-hidden rounded-full border border-transparent px-12 py-0 text-sm hover:border-zinc-400/40 hover:bg-primary motion-safe:active:scale-[0.97]">
      <span
        aria-hidden="true"
        className="absolute top-1/2 right-6 -z-10 aspect-square w-[260%] -translate-y-1/2 translate-x-1/2 scale-0 rounded-full bg-background motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-focus-visible:scale-100"
      />
      <span className="-translate-x-1.5 group-hover:translate-x-1.5 group-hover:text-foreground group-focus-visible:translate-x-1.5 group-focus-visible:text-foreground motion-safe:transition-[translate,color] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]">
        Let&apos;s Collaborate
      </span>
      <span
        aria-hidden="true"
        className="absolute right-1 grid size-10 place-items-center rounded-full bg-background text-foreground group-hover:scale-75 group-hover:opacity-0 group-focus-visible:scale-75 group-focus-visible:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-300"
      >
        <ArrowUpRight size={16} />
      </span>
      <span
        aria-hidden="true"
        className="absolute left-1 grid size-10 scale-75 rotate-45 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-safe:transition-[opacity,scale] motion-safe:duration-300"
      >
        <ArrowUpRight size={16} />
      </span>
    </Button>
  );
};

export default ButtonWithIconDemo;
