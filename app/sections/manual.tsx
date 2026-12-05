import CopyButton from "@/components/ui/copy-button";
import SectionHeader from "./section-header";

const usageSnippet = `import { Button } from "@/components/ui/button";

export function Example() {
  return <Button variant="primary">Continue</Button>;
}`;

export default function Manual() {
  return (
    <section
      id="documentation"
      className="w-full scroll-mt-24 px-4 py-12 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <SectionHeader
          index="05"
          eyebrow="Get started"
          title="Three steps to compose"
          description="Start composing in Next.js and Tailwind v4, or hand the whole thing to your agent over MCP."
          href="/docs"
          cta="Read the docs"
        />

        <div className="bevel-frame-outer rounded-[12px] p-1">
          <div className="bevel-frame-inner divide-y divide-black/[0.06] rounded-[8px] dark:divide-white/[0.07]">
            <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="bevel-well inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  01
                </span>
                <div>
                  <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                    Initialize tokens
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Scaffold bevel surface utilities and monochrome theme tokens.
                  </p>
                </div>
              </div>
              <CopyButton
                compact
                text="npx compose-ui-cli init"
                className="self-start sm:self-auto"
              />
            </div>

            <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="bevel-well inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  02
                </span>
                <div>
                  <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                    Add components
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Pull primitives directly into your local components folder.
                  </p>
                </div>
              </div>
              <CopyButton
                compact
                text="npx compose-ui-cli add button switch"
                label="npx compose-ui-cli add button"
                className="self-start sm:self-auto"
              />
            </div>

            <div className="p-4">
              <div className="flex items-start gap-3">
                <span className="bevel-well inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  03
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                        Import & use
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        Zero runtime lock-in—customize tokens and motion freely.
                      </p>
                    </div>
                    <CopyButton
                      compact
                      label="Copy"
                      text={usageSnippet}
                      className="shrink-0"
                    />
                  </div>

                  <pre className="bevel-well mt-3 overflow-x-auto rounded-[8px] p-3 font-mono text-[11px] leading-relaxed text-zinc-800 dark:text-zinc-200">
                    <code>{usageSnippet}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
