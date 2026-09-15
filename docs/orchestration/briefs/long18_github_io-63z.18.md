# Worker brief — long18_github_io-63z.18

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- No new packages. Behaviour unchanged; do not weaken or delete tests (move them with the code).
- Refine is `@refinedev/core` 5.0.12: read its type definitions in `node_modules/@refinedev/core/dist/` for the mutation return shape and the `HttpError` type instead of guessing.

## Bead

`long18_github_io-63z.18` — Typecheck all admin code and fold section duplicates into the kit

## Context

`tsconfig.json` now includes all of `src` and `tests`. `pnpm exec tsc --noEmit` reports these errors (also in `/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/tsc-errors.txt`):

```
src/admin/about/education-form-view.tsx(4,10): error TS2305: Module '"../kit/month-input"' has no exported member 'MonthInput'.
src/admin/about/education-form-view.tsx(53,22): error TS7006: Parameter 'm' implicitly has an 'any' type.
src/admin/about/education-form-view.tsx(60,22): error TS7006: Parameter 'm' implicitly has an 'any' type.
src/admin/about/experience-form-view.tsx(5,10): error TS2305: Module '"../kit/month-input"' has no exported member 'MonthInput'.
src/admin/about/experience-form-view.tsx(55,22): error TS7006: Parameter 'm' implicitly has an 'any' type.
src/admin/about/experience-form-view.tsx(62,22): error TS7006: Parameter 'm' implicitly has an 'any' type.
src/admin/kit/use-zod-form.ts(20,55): error TS2344: Type 'Error' does not satisfy the constraint 'HttpError'.
src/admin/projects/category-create-form.tsx(19,30): error TS2339: Property 'isPending' does not exist on type 'UseCreateReturnType<BaseRecord, HttpError, {}> & UseLoadingOvertimeReturnType'.
src/admin/projects/category-form.tsx(28,30): error TS2339: Property 'isPending' does not exist on type 'UseUpdateReturnType<BaseRecord, HttpError, {}>'.
src/admin/projects/project-create-form.tsx(24,30): error TS2339: Property 'isPending' does not exist on type 'UseCreateReturnType<BaseRecord, HttpError, {}> & UseLoadingOvertimeReturnType'.
src/admin/projects/project-form-view.tsx(4,28): error TS5097: An import path can only end with a '.tsx' extension when 'allowImportingTsExtensions' is enabled.
src/admin/projects/project-form-view.tsx(5,54): error TS5097: An import path can only end with a '.ts' extension when 'allowImportingTsExtensions' is enabled.
src/admin/projects/project-form.tsx(28,30): error TS2339: Property 'isPending' does not exist on type 'UseUpdateReturnType<BaseRecord, HttpError, {}>'.
src/admin/projects/projects-tab.tsx(24,31): error TS2339: Property 'isPending' does not exist on type 'UseUpdateManyReturnType<BaseRecord, HttpError, {}>'.
src/admin/story/use-record-form.ts(22,55): error TS2344: Type 'Error' does not satisfy the constraint 'HttpError'.
```

## Goal

1. Rename `src/admin/kit/month-input.ts` to `month-value.ts` (it shadows `month-input.tsx`); update every import and test.
2. Fix every error above the Refine 5 way (`HttpError` generics; the pending flag where Refine 5 exposes it); no `any`, no `@ts-expect-error`; drop `.ts`/`.tsx` extensions from imports.
3. Move the local record dialogs (`src/admin/about/*record-dialog*`, `src/admin/projects/*record-dialog*` or similarly named) into one `src/admin/kit/record-dialog.tsx` and use it from both sections.
4. Give kit `useZodForm` an optional `meta` (e.g. `idColumnName`) and replace `src/admin/story/use-record-form.ts` with it.
5. `docs/foundation/toolchain.md` Known gaps → a rule: "Do not narrow tsconfig `include` to the entry file: code not yet imported is never typechecked and workers report a false pass."
6. `pnpm verify` green.

## Owns

`src/admin/**`, `tests/admin/**`, `docs/foundation/toolchain.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.18.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
