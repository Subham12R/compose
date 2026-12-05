import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

const ButtonWithIconDemo = () => {
  return (
    <Button className="group relative isolate h-12 w-fit cursor-pointer overflow-hidden rounded-full border border-transparent p-1 ps-6 pe-14 hover:border-zinc-400/40 text-sm font-medium transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary hover:ps-[60px] hover:pe-6 active:scale-[0.97]">
      {/* Inverted fill that grows out of the arrow knob */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 right-[24px] -z-10 aspect-square w-[260%] -translate-y-1/2 translate-x-1/2 scale-0 rounded-full bg-background transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100"
      />
      <span className="relative z-10 transition-colors duration-300 group-hover:text-foreground">
        Let&apos;s Collaborate
      </span>
      <div className="absolute right-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:right-[calc(100%-44px)] group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]">
        <ArrowUpRight size={16} />
      </div>
    </Button>
  );
};

export default ButtonWithIconDemo;
