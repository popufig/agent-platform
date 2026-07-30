/**
 * File-based tools and skills, checked three ways.
 *
 * Part 1 is the manifest validator against the shapes that would otherwise fail later
 * and less legibly.
 *
 * Part 2 is the one that has to be measured rather than argued: the interpolation
 * survives a REAL `/bin/sh -c` inside the session. The daemon runs
 * `exec.CommandContext(ctx, "/bin/sh", "-c", req.GetCommand())` (`server.go:469`), so
 * a quoting bug here is a shell injection into the sandbox. Asserting the quoting
 * function against itself would prove nothing about `sh`'s parser -- these cases go
 * over the wire and come back.
 *
 * Part 3 is the control-plane env: that it emits GUEST paths (so `skill.filePath`
 * points at something the model can open), that it refuses everything that mutates,
 * and that `exec` on it is a refusal rather than a host shell.
 *
 *   make daemon-up && npx tsx src/manifest-check.ts
 */
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { createModels, fauxProvider } from "@earendil-works/pi-ai";
import { AgentHarness, InMemorySessionStorage, Session, loadSkills } from "@earendil-works/pi-agent-core";
import { createSkeletonTools } from "./tools.ts";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { ControlPlaneEnv } from "./control-plane-env.ts";
import { loadManifestTools, shellQuote } from "./manifest-tools.ts";
import type { AgentTool } from "@earendil-works/pi-agent-core";

const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";
const TOKEN = process.env.AGENTENV_TOKEN;

let pass = 0;
const failures: string[] = [];

function check(name: string, cond: boolean, detail = "") {
  if (cond) {
    pass++;
    console.log(`  \x1b[32mPASS\x1b[0m ${name}`);
  } else {
    failures.push(`${name}${detail ? ` -- ${detail}` : ""}`);
    console.log(`  \x1b[31mFAIL\x1b[0m ${name}${detail ? ` -- ${detail}` : ""}`);
  }
}

function section(t: string) {
  console.log(`\n\x1b[1m${t}\x1b[0m`);
}

/** Write a throwaway manifest directory and return its path. */
async function tempDirWith(files: Record<string, string>): Promise<string> {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "manifest-check-"));
  for (const [name, body] of Object.entries(files)) {
    const p = nodePath.join(dir, name);
    await fs.mkdir(nodePath.dirname(p), { recursive: true });
    await fs.writeFile(p, body);
  }
  return dir;
}

const VALID = {
  name: "probe",
  label: "Probe",
  description: "a probe",
  parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
  run: { exec: { argv: ["echo", "{{path}}"] } },
};
const withManifest = (patch: Record<string, unknown>) =>
  JSON.stringify({ ...VALID, ...patch });

// ---------------------------------------------------------------------------
// Part 1 — the validator
// ---------------------------------------------------------------------------

async function validator(env: VsockExecutionEnv) {
  section("manifests that must LOAD");
  {
    const dir = await tempDirWith({
      "a.json": withManifest({}),
      "b.json": withManifest({ name: "reader", run: { read: { path: "{{path}}" } } }),
      "c.json": withManifest({
        name: "writer",
        parameters: {
          type: "object",
          properties: { path: { type: "string" }, body: { type: "string" } },
          required: ["path", "body"],
        },
        run: { write: { path: "{{path}}", content: "{{body}}" } },
      }),
      "notes.txt": "ignored: only *.json is scanned",
    });
    const r = await loadManifestTools(dir, env);
    check("three valid manifests load", r.tools.length === 3, `got ${r.tools.length}`);
    check("no diagnostics for valid manifests", r.diagnostics.length === 0, JSON.stringify(r.diagnostics));
    check(
      "the parameters object is the parsed one, held by identity",
      r.tools[0]!.tool.parameters === r.tools[0]!.manifest.parameters,
    );
    check("a non-.json file is not scanned", !r.tools.some((t) => t.manifest.name === "notes"));
    await fs.rm(dir, { recursive: true, force: true });
  }

  section("manifests that must be REFUSED");
  const bad: Array<[string, string, string]> = [
    ["a code entrypoint", withManifest({ entry: "./tool.ts" }), "never code"],
    ["a module key", withManifest({ module: "x" }), "never code"],
    ["no run binding", JSON.stringify({ ...VALID, run: {} }), "exactly one"],
    [
      "two run bindings",
      withManifest({ run: { exec: { argv: ["echo"] }, read: { path: "/x" } } }),
      "exactly one",
    ],
    ["a name with a capital", withManifest({ name: "Probe" }), "must match"],
    ["a name with a dash", withManifest({ name: "pro-be" }), "must match"],
    ["parameters that are not an object schema", withManifest({ parameters: { type: "array" } }), "must be"],
    [
      "required naming an undeclared property",
      withManifest({
        parameters: { type: "object", properties: { path: { type: "string" } }, required: ["nope"] },
      }),
      "not in properties",
    ],
    [
      "required as a bare string",
      withManifest({
        parameters: { type: "object", properties: { path: { type: "string" } }, required: "path" },
      }),
      "array of strings",
    ],
    [
      "a $ref anywhere in the schema",
      withManifest({
        parameters: {
          type: "object",
          properties: { path: { $ref: "#/$defs/p" } },
          required: ["path"],
          $defs: { p: { type: "string" } },
        },
      }),
      "flat and self-contained",
    ],
    [
      "an object-typed parameter",
      withManifest({
        parameters: { type: "object", properties: { path: { type: "object" } }, required: ["path"] },
      }),
      "can be interpolated",
    ],
    [
      "a placeholder that is not a declared parameter",
      withManifest({ run: { exec: { argv: ["echo", "{{nope}}"] } } }),
      "not a declared parameter",
    ],
    [
      "a placeholder on an OPTIONAL parameter",
      withManifest({
        parameters: { type: "object", properties: { path: { type: "string" } }, required: [] },
        run: { exec: { argv: ["echo", "{{path}}"] } },
      }),
      "empty argument",
    ],
    ["an empty argv", withManifest({ run: { exec: { argv: [] } } }), "non-empty array"],
    ["a non-string cwd", withManifest({ run: { exec: { argv: ["echo"], cwd: 42 } } }), "cwd\" must be a string"],
    ["a zero timeout", withManifest({ run: { exec: { argv: ["echo"], timeout: 0 } } }), "positive number"],
    [
      "a non-integer maxLines",
      withManifest({ name: "r", run: { read: { path: "{{path}}", maxLines: 1.5 } } }),
      "positive integer",
    ],
    [
      "a prototype-chain key in required",
      withManifest({
        parameters: { type: "object", properties: { path: { type: "string" } }, required: ["constructor"] },
      }),
      "not in properties",
    ],
    [
      "a prototype-chain key as a placeholder",
      withManifest({ run: { exec: { argv: ["echo", "{{toString}}"] } } }),
      "not a declared parameter",
    ],
    ["malformed JSON", "{not json", ""],
  ];
  for (const [name, body, expect] of bad) {
    const dir = await tempDirWith({ "x.json": body });
    const r = await loadManifestTools(dir, env);
    const msg = r.diagnostics[0]?.message ?? "";
    check(
      `refused: ${name}`,
      r.tools.length === 0 && r.diagnostics.length === 1 && msg.includes(expect),
      `tools=${r.tools.length} msg=${msg.slice(0, 110)}`,
    );
    await fs.rm(dir, { recursive: true, force: true });
  }

  section("name collisions");
  {
    const dir = await tempDirWith({
      "a.json": withManifest({ name: "dup" }),
      "b.json": withManifest({ name: "dup" }),
    });
    const r = await loadManifestTools(dir, env);
    check("a duplicate name loads once and diagnoses once", r.tools.length === 1 && r.diagnostics.length === 1);
    await fs.rm(dir, { recursive: true, force: true });
  }
  {
    // The check that matters: pi-ai dedupes deferred tools by LOWERCASED name, so two
    // tools differing only in case silently collapse while pi's own uniqueness check
    // passes both. Manifest names are lowercase by rule, so the collision can only
    // arrive from the built-in side -- which is exactly what is asserted here.
    const dir = await tempDirWith({ "a.json": withManifest({ name: "bash" }) });
    const r = await loadManifestTools(dir, env, ["Bash"]);
    check(
      "a manifest colliding case-insensitively with a built-in is refused",
      r.tools.length === 0 && (r.diagnostics[0]?.message ?? "").includes("collides"),
      r.diagnostics[0]?.message ?? "no diagnostic",
    );
    await fs.rm(dir, { recursive: true, force: true });
  }

  section("a missing directory is not an error");
  {
    const r = await loadManifestTools("/nonexistent/tools/dir", env);
    check("no tools, no diagnostics", r.tools.length === 0 && r.diagnostics.length === 0);
  }
}

// ---------------------------------------------------------------------------
// Part 2 — quoting, measured against the real /bin/sh in the session
// ---------------------------------------------------------------------------

/**
 * Every string here is fed to a manifest tool as an argument and must come back
 * BYTE-IDENTICAL from `printf %s` inside the guest. If any of them is interpreted
 * rather than passed, this is a shell injection into the sandbox.
 */
const HOSTILE = [
  "plain",
  "with space",
  "it's got a quote",
  "'; touch /tmp/pwned; echo '",
  '"double" quotes',
  "$HOME and ${HOME}",
  "`id`",
  "$(id)",
  "back\\slash",
  "semi;colon && pipe | redirect > file",
  "new\nline",
  "tab\there",
  "glob* ? [a-z]",
  "~tilde",
  "#hash",
  "!bang",
  "unicode ✓ 中文",
  "-- --leading-dashes",
  "()[]{}<>",
  "bel and [31mansi",
];

async function quoting(env: VsockExecutionEnv) {
  section("shellQuote — the bytes survive a real /bin/sh -c");

  const dir = await tempDirWith({
    "echoer.json": JSON.stringify({
      name: "echoer",
      label: "Echoer",
      description: "print the argument verbatim",
      parameters: { type: "object", properties: { s: { type: "string" } }, required: ["s"] },
      // printf %s, not echo: echo mangles backslashes and leading dashes in some
      // shells, which would make a quoting failure look like a quoting success.
      run: { exec: { argv: ["printf", "%s", "{{s}}"], cwd: "/workspace" } },
    }),
  });
  const loaded = await loadManifestTools(dir, env);
  const tool = loaded.tools[0]?.tool;
  if (!tool) {
    check("the echoer manifest loaded", false, JSON.stringify(loaded.diagnostics));
    return;
  }

  for (const s of HOSTILE) {
    const out = await tool.execute("id", { s } as never);
    const got = (out.content[0] as { text: string }).text;
    check(
      `verbatim: ${JSON.stringify(s).slice(0, 44)}`,
      got === s,
      `got ${JSON.stringify(got).slice(0, 80)}`,
    );
  }

  // The injection that the quoting exists to stop, checked by its EFFECT rather than
  // by the returned string: nothing may be created in the guest.
  const canary = "/tmp/manifest-check-injection-canary";
  await env.exec(`rm -f ${canary}`);
  await tool.execute("id", { s: `x'; touch ${canary}; echo 'y` } as never);
  const probe = await env.exec(`test -e ${canary} && echo PRESENT || echo ABSENT`);
  check(
    "the injection attempt created nothing in the guest",
    probe.ok && probe.value.stdout.trim() === "ABSENT",
    probe.ok ? probe.value.stdout.trim() : "exec failed",
  );

  // maxLines was DECLARED on the read binding and ignored at execute time, so a
  // manifest asking for 3 lines pulled the whole file across the wire and into the
  // transcript. Checked by behaviour against a real file in the guest.
  {
    await env.writeFile("/workspace/manifest-check-lines.txt", "l1\nl2\nl3\nl4\nl5\n");
    const rd = await tempDirWith({
      "r.json": JSON.stringify({
        name: "bounded_read",
        label: "BoundedRead",
        description: "read at most 3 lines",
        parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
        run: { read: { path: "{{path}}", maxLines: 3 } },
      }),
    });
    const bounded = (await loadManifestTools(rd, env)).tools[0]?.tool;
    if (bounded) {
      const out = (
        (await bounded.execute("id", { path: "/workspace/manifest-check-lines.txt" } as never))
          .content[0] as { text: string }
      ).text;
      check(
        "a read binding honours its declared maxLines",
        out.split("\n").filter((l) => l !== "").length === 3,
        JSON.stringify(out),
      );
    } else {
      check("the bounded_read manifest loaded", false);
    }
    await env.remove("/workspace/manifest-check-lines.txt");
    await fs.rm(rd, { recursive: true, force: true });
  }

  // A NUL byte cannot be an argv element, so it is refused at the boundary rather
  // than silently truncating the command into a different one.
  check("shellQuote refuses a NUL byte", (() => {
    try {
      shellQuote("a\0b");
      return false;
    } catch {
      return true;
    }
  })());

  await fs.rm(dir, { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
// Part 3 — the control-plane env
// ---------------------------------------------------------------------------

async function controlPlane() {
  section("ControlPlaneEnv — guest paths out, host bytes in");

  const hostDir = await tempDirWith({
    "alpha/SKILL.md": "---\nname: alpha\ndescription: the first skill\n---\nbody A\n",
    "alpha/scripts/run.sh": "#!/bin/sh\necho hi\n",
    "beta/SKILL.md": "---\nname: beta\ndescription: the second skill\n---\nbody B\n",
    "gamma/SKILL.md": "---\nname: gamma\n---\nno description, must be dropped\n",
  });
  const env = new ControlPlaneEnv({ hostDir, guestRoot: "/skills" });

  const canon = await env.canonicalPath("/skills");
  check("canonicalPath returns the guest root", canon.ok && canon.value === "/skills", JSON.stringify(canon));

  const list = await env.listDir("/skills");
  check(
    "listDir emits guest paths, never host paths",
    list.ok && list.value.every((e) => e.path.startsWith("/skills/") && !e.path.includes(hostDir)),
    list.ok ? JSON.stringify(list.value.map((e) => e.path)) : "listDir failed",
  );

  const read = await env.readTextFile("/skills/alpha/SKILL.md");
  check("readTextFile reads the host bytes", read.ok && read.value.includes("body A"));

  {
    // The regression that made this whole feature load ZERO skills, silently.
    // loadSkills canonicalises the root first, so if the root's own realpath is
    // compared against the unresolved path, the root is judged to be outside itself.
    // A symlinked layer is the normal case, not the exotic one -- a version-pinned
    // skill set pointing at a CAS blob is precisely this shape.
    const link = nodePath.join(await fs.mkdtemp(nodePath.join(os.tmpdir(), "cp-link-")), "skills");
    await fs.symlink(hostDir, link);
    const linked = new ControlPlaneEnv({ hostDir: link, guestRoot: "/skills" });
    const c = await linked.canonicalPath("/skills");
    check("a SYMLINKED root canonicalises to itself", c.ok && c.value === "/skills", JSON.stringify(c));
    const s = await loadSkills(linked, ["/skills"]);
    check("skills load through a symlinked root", s.skills.length === 2, `got ${s.skills.length}`);
    await fs.rm(nodePath.dirname(link), { recursive: true, force: true });
  }

  section("ControlPlaneEnv — refusals");
  for (const [name, r] of [
    ["writeFile", await env.writeFile("/skills/x", "y")],
    ["appendFile", await env.appendFile("/skills/x", "y")],
    ["createDir", await env.createDir("/skills/x")],
    ["remove", await env.remove("/skills/x")],
    ["createTempDir", await env.createTempDir()],
    ["createTempFile", await env.createTempFile()],
  ] as const) {
    check(`${name} is refused as not_supported`, !r.ok && r.error.code === "not_supported");
  }
  const ex = await env.exec("echo this must not run");
  check(
    "exec is refused, not executed",
    !ex.ok && ex.error.code === "shell_unavailable",
    ex.ok ? `IT RAN: ${ex.value.stdout}` : "",
  );

  section("ControlPlaneEnv — scoping");
  for (const p of ["/etc/passwd", "/skills/../etc/passwd", "/skills/../../etc/passwd"]) {
    const r = await env.readTextFile(p);
    check(`${p} is refused`, !r.ok && r.error.code === "permission_denied", JSON.stringify(r));
  }
  // A symlink out is followed by node:fs, so canonicalPath is where it is caught.
  // This is scoping, not containment -- the class comment says so, and this asserts
  // the behaviour that is actually there rather than one that is not.
  await fs.symlink("/etc", nodePath.join(hostDir, "escape"));
  const esc = await env.canonicalPath("/skills/escape");
  check(
    "canonicalPath refuses a symlink leaving the root",
    !esc.ok && esc.error.code === "permission_denied",
    JSON.stringify(esc),
  );

  {
    // A directory whose NAME starts with "..", which is legal and was being denied by a
    // `rel.startsWith("..")` test that could not tell a name from a segment.
    await fs.mkdir(nodePath.join(hostDir, "..cache"), { recursive: true });
    await fs.writeFile(nodePath.join(hostDir, "..cache", "x.txt"), "in-root\n");
    const c = await env.canonicalPath("/skills/..cache/x.txt");
    check(
      "an in-root name beginning with '..' is not treated as an escape",
      c.ok && c.value === "/skills/..cache/x.txt",
      JSON.stringify(c),
    );
  }

  section("loadSkills through the control-plane env");
  {
    // The property this whole design exists for: filePath must be the path the MODEL
    // can open, not the path this process read. Getting it wrong typechecks, loads,
    // and tells the model to read a file that is not in its namespace.
    const skillsEnv = new ControlPlaneEnv({ hostDir, guestRoot: "/skills" });
    const { skills, diagnostics } = await loadSkills(skillsEnv, ["/skills"]);
    const names = skills.map((s) => s.name).sort();
    check("both well-formed skills load", names.join(",") === "alpha,beta", names.join(","));
    check(
      "a skill with no description is dropped WITH a diagnostic",
      skills.every((s) => s.name !== "gamma") && diagnostics.some((d) => d.path.includes("gamma")),
      JSON.stringify(diagnostics.map((d) => `${d.code} ${d.path}`)),
    );
    check(
      "every filePath is a guest path under /skills",
      skills.every((s) => s.filePath.startsWith("/skills/") && !s.filePath.includes(hostDir)),
      JSON.stringify(skills.map((s) => s.filePath)),
    );
    check(
      "the body came from the host file",
      skills.find((s) => s.name === "alpha")?.content.includes("body A") === true,
    );
  }

  await fs.rm(hostDir, { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
// Part 4 — the reload path, against a REAL harness
// ---------------------------------------------------------------------------

/**
 * The bug this section exists for shipped green through every other check.
 *
 * `setTools(tools)` without `activeToolNames` keeps the PREVIOUS active list and
 * validates it against the NEW tool map (`agent-harness.js:801-805`), and what reaches
 * the model is `activeTools`, not `getTools()`. So the UI listed a newly added manifest
 * tool, `/state` listed it, and the model was never offered it -- while every assertion
 * about loading manifests passed. Deleting a manifest was worse: `setTools` threw
 * `Unknown tool(s): X`, and since `activeToolNames` is only assigned after validation
 * succeeds, it threw for the rest of the process's life.
 *
 * No faux model responses are needed: this is about what the harness holds, not what it
 * says. The faux provider is here only so a harness can be constructed without
 * credentials.
 */
async function reloadPath(env: VsockExecutionEnv) {
  section("harness.setTools — the reload path");

  const models = createModels();
  const faux = fauxProvider({ provider: "faux-reload" });
  models.setProvider(faux.provider);
  // Widened to AgentTool[] deliberately: createSkeletonTools returns three DISTINCT
  // concrete tool types, and letting the harness infer TTool from them makes it reject
  // the manifest tools this section exists to add.
  const builtin: AgentTool[] = createSkeletonTools(env);

  const dir = await tempDirWith({ "extra.json": withManifest({ name: "extra" }) });
  const extra = (await loadManifestTools(dir, env, builtin.map((t) => t.name))).tools.map((t) => t.tool);

  const harness = new AgentHarness({
    models,
    env,
    session: new Session(new InMemorySessionStorage()),
    model: faux.getModel(),
    tools: builtin,
    systemPrompt: "s",
  });

  await harness.setTools([...builtin, ...extra], [...builtin, ...extra].map((t) => t.name));
  check(
    "an added manifest tool reaches the ACTIVE set, not just the tool map",
    harness.getActiveTools().some((t) => t.name === "extra"),
    harness.getActiveTools().map((t) => t.name).join(","),
  );

  // ...and back down again, which is what threw permanently before.
  let removeError = "";
  try {
    await harness.setTools(builtin, builtin.map((t) => t.name));
  } catch (e) {
    removeError = e instanceof Error ? e.message : String(e);
  }
  check("removing a manifest tool does not throw", removeError === "", removeError);
  check(
    "the removed tool is gone from the active set",
    !harness.getActiveTools().some((t) => t.name === "extra"),
    harness.getActiveTools().map((t) => t.name).join(","),
  );

  // The shape of the original defect, asserted directly so the fix cannot silently
  // regress into the one-argument call.
  const dropped = new AgentHarness({
    models,
    env,
    session: new Session(new InMemorySessionStorage()),
    model: faux.getModel(),
    tools: builtin,
    systemPrompt: "s",
  });
  await dropped.setTools([...builtin, ...extra]);
  check(
    "[measured] setTools WITHOUT activeToolNames leaves the new tool inactive",
    dropped.getTools().some((t) => t.name === "extra") &&
      !dropped.getActiveTools().some((t) => t.name === "extra"),
    `tools=${dropped.getTools().length} active=${dropped.getActiveTools().length}`,
  );

  await fs.rm(dir, { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
// Part 5 — the page's own escaping, run rather than eyeballed
// ---------------------------------------------------------------------------

/**
 * A filename is chosen by the SANDBOX and rendered into an HTML attribute by the
 * workspace panel. With only `& < >` escaped, a name containing a double quote closes
 * the attribute and adds event handlers -- no angle bracket required -- and the script
 * then runs in the page that drives the agent and holds the transcript.
 *
 * The actual shipped function is extracted from `ui.html` and executed, so this cannot
 * pass against a page that was edited back to the three-character version.
 */
async function pageEscaping() {
  section("ui.html esc() — sandbox-chosen filenames cannot break out of an attribute");

  const html = await fs.readFile(nodePath.join(nodePath.dirname(new URL(import.meta.url).pathname), "ui.html"), "utf8");
  const escSrc = /const ESC = \{[^}]*\};\s*const esc = [^;]*;/.exec(html)?.[0];
  if (!escSrc) {
    check("the esc() definition was found in ui.html", false, "regex did not match -- was it renamed?");
    return;
  }
  const esc = new Function(`${escSrc} return esc;`)() as (s: string) => string;

  const hostile = [
    'a" style="animation:pulse 1s" onanimationstart="alert(1)',
    "b' onclick='alert(1)",
    "<script>alert(1)</script>",
    'both"and\'quotes',
    "&amp; already escaped",
  ];
  for (const s of hostile) {
    const out = esc(s);
    check(
      `escaped: ${JSON.stringify(s).slice(0, 46)}`,
      !/["'<>]/.test(out),
      `left a live character: ${out.slice(0, 70)}`,
    );
  }
  check("esc is not lossy for ordinary text", esc("/workspace/sales.csv") === "/workspace/sales.csv");
}

// ---------------------------------------------------------------------------

async function main() {
  const env = new VsockExecutionEnv({ transport: TRANSPORT, cwd: "/workspace", token: TOKEN });
  try {
    await env.health();
  } catch (e) {
    console.error(`\n  cannot reach the daemon at ${TRANSPORT}: ${String(e)}`);
    console.error("  start it with `make daemon-up`\n");
    process.exitCode = 1;
    return;
  }

  await validator(env);
  await quoting(env);
  await controlPlane();
  await reloadPath(env);
  await pageEscaping();

  console.log(`\n  ${pass} passed, ${failures.length} failed`);
  for (const f of failures) console.log(`   \x1b[31m${f}\x1b[0m`);
  await env.cleanup();
  process.exitCode = failures.length === 0 ? 0 : 1;
}

main().catch((e) => {
  console.error("manifest-check crashed:", e);
  process.exitCode = 1;
});
