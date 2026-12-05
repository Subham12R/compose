export default function PolicyLayout({ children }: { children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 pb-20 pt-32 text-zinc-800 dark:text-zinc-200 [&_a]:underline [&_a]:underline-offset-4 [&_h1]:font-serif [&_h1]:text-4xl [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_p]:leading-7">
      {children}
      <p className="mt-10">Contact <a href="mailto:hello@composeui.dev">hello@composeui.dev</a>.</p>
    </article>
  );
}
