## Summary

<!-- Briefly describe what this PR adds, fixes, or improves. Link any related issue e.g. Fixes #12 -->

## Visual Preview

<!-- Attach Light & Dark mode screenshots or a short screen recording for UI/motion changes -->

## Checklist

- [ ] Follows concentric radius geometry (`outerRadius - padding = innerRadius`) and supports both Light and Dark themes
- [ ] Respects `prefers-reduced-motion: reduce` and keyboard navigation (`Tab`, `Escape`, `:focus-visible`)
- [ ] Ran `npm run build:registry` to sync `public/r/`, `llms.txt`, CLI, and MCP registries
- [ ] Passed `npx tsc --noEmit`, `npm run lint`, and `npm run build` with zero errors
