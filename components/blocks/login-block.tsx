"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { tactile } from "@/lib/tactile-sound";

export function LoginBlock() {
  const [email, setEmail] = useState("subham@compose.dev");
  const [password, setPassword] = useState("compose-studio-pass");
  const [showPassword, setShowPassword] = useState(false);
  const [signedInUser, setSignedInUser] = useState<string | null>(null);

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center rounded-[12px] border border-black/[0.08] bg-zinc-50/70 p-6 dark:border-white/[0.08] dark:bg-[#0e0e0e]">
      <div className="bevel-frame-outer w-full max-w-sm rounded-[16px] p-1">
        <div className="bevel-frame-inner rounded-[12px] p-6 sm:p-7">
          {signedInUser ? (
            <div className="ai-fade-up flex flex-col items-center py-6 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <CheckIcon drawn className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Welcome back
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Signed in as{" "}
                <span className="font-mono text-zinc-800 dark:text-zinc-200">
                  {signedInUser}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  tactile.off();
                  setSignedInUser(null);
                }}
                className="bevel-btn mt-5 w-full cursor-pointer rounded-[10px] py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div>
              <div className="text-center">
                <h3 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Sign in to Compose
                </h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Enter your credentials to access your workspace.
                </p>
              </div>

              {/* OAuth Providers */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    tactile.chime();
                    setSignedInUser("github/subham12r");
                  }}
                  className="bevel-btn flex cursor-pointer items-center justify-center gap-2 rounded-[10px] py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 fill-current"
                  >
                    <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
                  </svg>
                  <span>GitHub</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    tactile.chime();
                    setSignedInUser("google/subham");
                  }}
                  className="bevel-btn flex cursor-pointer items-center justify-center gap-2 rounded-[10px] py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <path
                      d="M14.2 8.15c0-.46-.04-.9-.12-1.32H8v2.5h3.48a2.98 2.98 0 0 1-1.29 1.95v1.62h2.09c1.22-1.13 1.92-2.79 1.92-4.75Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M8 14.5c1.74 0 3.2-.58 4.28-1.57l-2.09-1.62c-.58.39-1.32.62-2.19.62-1.68 0-3.1-1.13-3.61-2.66H2.23v1.67A6.5 6.5 0 0 0 8 14.5Z"
                      fill="#34A853"
                    />
                    <path
                      d="M4.39 9.27a3.9 3.9 0 0 1 0-2.54V5.06H2.23a6.5 6.5 0 0 0 0 5.88l2.16-1.67Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M8 4.07c.95 0 1.8.33 2.47.97l1.85-1.85C11.19 2.13 9.73 1.5 8 1.5a6.5 6.5 0 0 0-5.77 3.56l2.16 1.67C4.9 5.2 6.32 4.07 8 4.07Z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span>Google</span>
                </button>
              </div>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-black/[0.06] dark:bg-white/[0.08]" />
                <span className="font-sans text-xs text-zinc-400 dark:text-zinc-500">
                  or continue
                </span>
                <span className="h-px flex-1 bg-black/[0.06] dark:bg-white/[0.08]" />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) {
                    tactile.chime();
                    setSignedInUser(email.trim());
                  } else {
                    tactile.deny();
                  }
                }}
                className="space-y-3.5"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="bevel-well w-full rounded-[9px] px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPassword((v) => {
                          if (!v) tactile.pop();
                          else tactile.off();
                          return !v;
                        });
                      }}
                      className="cursor-pointer font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bevel-well w-full rounded-[9px] px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
                  />
                </div>

                <button
                  type="submit"
                  className="bevel-btn-primary mt-2 w-full cursor-pointer rounded-[10px] py-2.5 text-xs font-medium"
                >
                  Sign in
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LoginBlock;
