# Dependency security maintenance

The project uses pnpm with one shared lockfile. A filesystem inventory (including
untracked files, pruning dependency, VCS, cache and build directories) found
16 JavaScript manifests:

- Root `package.json`
- `artifacts/{api-server,mockup-sandbox,web}/package.json`
- `lib/{api-client-react,api-spec,api-zod,db}/package.json`
- `scripts/package.json`
- Seven bundled skill-template manifests under `.local/skills/`. These are not
  installed workspace packages and have no independent lockfiles; they use
  workspace/catalog references when instantiated.

`pnpm audit --fix` was invoked from each manifest directory. In this workspace
pnpm writes the resulting overrides to the shared `pnpm-workspace.yaml`.
Direct dependencies/catalog entries were upgraded, and overlapping generated
overrides were consolidated into bounded security floors.

## Upstream exception: braces

GHSA-vfj7-8cjw-p6xm has no fixed upstream `braces` release. `fast-glob`,
Orval and the Vercel builder pull it in through `micromatch`; updating those
parents alone does not remove it. Most current patterns are fixed developer
inputs, but filesystem tooling must not rely on that for safety.

The workspace aliases **all** `braces` resolutions to the exact
`@dieub/braces-depth-guard@3.0.3-pn.3` release. The published source was compared
with upstream 3.0.3: the callable API is unchanged; changes add bounded nesting
to the parser and recursive AST walkers, validate length/depth options, and
reject parent-chain cycles. There are no install scripts or new runtime
dependencies. The lockfile pins its integrity. Regression tests exercise normal
matching/expansion, malformed/deep patterns and cyclic ASTs in a subprocess with
a timeout. Reassess this alias when upstream publishes a verified fix; do not
replace it with unpatched upstream `braces` merely to remove the override.

## Checks

```sh
pnpm install --frozen-lockfile
pnpm audit
pnpm run test:dependency-security
pnpm run typecheck
pnpm run test:contact
pnpm run test:consent
pnpm run test:vercel-package
PORT=3000 BASE_PATH=/ NODE_ENV=production pnpm --filter @workspace/web run build
PORT=3001 BASE_PATH=/__mockup/ NODE_ENV=production pnpm --filter @workspace/mockup-sandbox run build
pnpm --filter @workspace/api-server run build
```

The dependency regression check walks the real filesystem and checks all
original 36 distinct vulnerable package/version pairs (119 advisory findings).
`pnpm audit` additionally checks newly disclosed advisories.
