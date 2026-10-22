import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");
const require = createRequire(join(root, "artifacts/mockup-sandbox/package.json"));
const glob = require("fast-glob");
const micromatchRequire = createRequire(
  createRequire(require.resolve("fast-glob")).resolve("micromatch"),
);
const bracesPath = micromatchRequire.resolve("braces");
const braces = micromatchRequire("braces");

// The 119 original advisories affect these 36 distinct package/version pairs.
const vulnerable = new Map([
  ["orval", ["8.5.3"]],
  ["fast-uri", ["3.1.0"]],
  ["smol-toml", ["1.5.2"]],
  ["minimatch", ["10.1.1"]],
  ["brace-expansion", ["1.1.14", "2.0.2", "5.0.5"]],
  ["path-to-regexp", ["6.1.0", "8.3.0"]],
  ["yaml", ["2.8.2"]],
  ["browserslist", ["4.28.1"]],
  ["vite", ["7.3.1"]],
  ["undici", ["5.28.4"]],
  ["linkify-it", ["5.0.0"]],
  ["tar", ["7.5.15"]],
  ["postcss", ["8.5.8"]],
  ["nanoid", ["3.3.11"]],
  ["sharp", ["0.34.5"]],
  ["esbuild", ["0.27.3"]],
  ["js-yaml", ["4.1.1"]],
  ["@babel/core", ["7.29.0"]],
  ["source-map-js", ["1.2.1"]],
  ["qs", ["6.15.0"]],
  ["picomatch", ["2.3.1", "4.0.3"]],
  ["markdown-it", ["14.1.1"]],
  ["@fastify/busboy", ["2.1.1"]],
  ["lodash", ["4.17.23"]],
  ["drizzle-orm", ["0.45.1"]],
  ["proxy-addr", ["2.0.7"]],
  ["body-parser", ["2.2.2"]],
  ["baseline-browser-mapping", ["2.10.0"]],
  ["fast-copy", ["4.0.2"]],
  ["postcss-selector-parser", ["6.0.10"]],
  ["ajv", ["8.6.3"]],
  ["braces", ["3.0.3"]],
]);

const excluded = new Set([
  "node_modules", ".git", "vendor", ".venv", "venv", "target",
  "dist", "build", ".next", ".cache",
]);

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && !excluded.has(entry.name)) yield* walk(path);
    else if (entry.isFile()) yield path;
  }
}

test("no original vulnerable pair is pinned in any nested manifest or pnpm lockfile", () => {
  let manifests = 0;
  let locks = 0;
  for (const path of walk(root)) {
    if (path.endsWith("/package.json")) {
      manifests++;
      const manifest = JSON.parse(readFileSync(path, "utf8"));
      for (const section of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
        for (const [name, specifier] of Object.entries(manifest[section] ?? {})) {
          assert.ok(
            !vulnerable.get(name)?.includes(specifier.replace(/^[~^=]/, "")),
            `${path}: ${name}@${specifier}`,
          );
        }
      }
    } else if (path.endsWith("/pnpm-lock.yaml")) {
      locks++;
      // Package and snapshot keys include peer suffixes; never confuse e.g.
      // 3.3.1 with 3.3.18 or an unrelated package's version field.
      const keys = [...readFileSync(path, "utf8").matchAll(/^ {2}['"]?(.+?)@([\d][\w.+-]*)(?:\([^:\n]*\))?['"]?:$/gm)];
      assert.ok(keys.length > 0, `No package keys found in ${path}`);
      for (const [, name, version] of keys) {
        assert.ok(!vulnerable.get(name)?.includes(version), `${path}: ${name}@${version}`);
      }
    }
  }
  assert.ok(manifests >= 9, "The inventory must include nested workspace manifests");
  assert.ok(locks > 0, "The shared lockfile must be checked");
});

test("every installed transitive braces copy uses the exact hardened fork", () => {
  const manifest = JSON.parse(readFileSync(join(dirname(bracesPath), "package.json"), "utf8"));
  assert.equal(manifest.name, "@dieub/braces-depth-guard");
  assert.equal(manifest.version, "3.0.3-pn.3");
  const lock = readFileSync(join(root, "pnpm-lock.yaml"), "utf8");
  const resolutions = [...lock.matchAll(/^ {6}braces: ['"]?([^'"\n]+)['"]?$/gm)].map((m) => m[1]);
  assert.ok(resolutions.length > 0);
  assert.ok(resolutions.every((value) => value === "@dieub/braces-depth-guard@3.0.3-pn.3"));
});

test("the hardened fork preserves brace matching, ranges, expansion and AST APIs", async () => {
  assert.deepEqual(braces("src/{a,b}.tsx", { expand: true }), ["src/a.tsx", "src/b.tsx"]);
  assert.deepEqual(braces.expand("{1..3}"), ["1", "2", "3"]);
  assert.deepEqual(braces("{a,{b,c}}", { expand: true }), ["a", "b", "c"]);
  assert.equal(braces.stringify(braces.parse("src/{a,b}.tsx")), "src/{a,b}.tsx");
  const matcher = new RegExp(`^${braces.compile("src/{a,b}.tsx")}$`);
  assert.ok(matcher.test("src/a.tsx"));
  assert.ok(!matcher.test("src/c.tsx"));
  assert.deepEqual(await glob("tests/{consent,dependency-security}.test.mjs", { cwd: root }), [
    "tests/consent.test.mjs",
    "tests/dependency-security.test.mjs",
  ]);
});

test("deep and malformed patterns fail within a bounded time without stack exhaustion", () => {
  // Isolate hostile inputs so an infinite loop or regression cannot hang CI.
  execFileSync(process.execPath, ["-e", `
    const assert = require("node:assert/strict");
    const braces = require(process.argv[1]);
    const patterns = [
      "{".repeat(2000) + "a,b" + "}".repeat(2000),
      "(".repeat(2000) + "x" + ")".repeat(2000),
      "{".repeat(2000) + "x",
    ];
    for (const pattern of patterns) {
      for (const method of ["parse", "compile", "expand", "stringify"]) {
        assert.throws(() => braces[method](pattern), /exceeds max depth/);
      }
      assert.throws(() => braces(pattern), /exceeds max depth/);
      assert.throws(() => braces(pattern, { maxDepth: Infinity }), /exceeds max depth/);
      assert.throws(() => braces(pattern, { maxDepth: 100000 }), /exceeds max depth/);
    }
    for (const method of ["compile", "expand", "stringify"]) {
      const ast = { type: "root", nodes: [] };
      ast.nodes.push(ast);
      assert.throws(() => braces[method](ast), /exceeds max depth/);
    }
  `, bracesPath], { timeout: 5000, stdio: "pipe" });
});
