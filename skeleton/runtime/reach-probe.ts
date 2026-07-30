import { validateToolArguments } from "@earendil-works/pi-ai";
import { createSkeletonTools } from "/Users/simon/Documents/AI/agents/agent-platform/skeleton/runtime/src/tools.ts";
import { evaluate } from "/Users/simon/Documents/AI/agents/agent-platform/skeleton/runtime/src/path-policy.ts";

const tools = createSkeletonTools({} as any);
for (const t of tools) {
  for (const args of [
    { file_path: "/proc/1/environ" },
    { file_path: "/tmp/x", content: "y" },
    { file_path: "/proc/1/environ", path: "/workspace/ok" },
  ]) {
    let outcome: string;
    try {
      const v = validateToolArguments(t as any, { id: "1", name: t.name, arguments: args } as any);
      outcome = `VALIDATED -> ${JSON.stringify(v)} ; policy=${JSON.stringify(evaluate(v, { roots: ["/workspace"] }))}`;
    } catch (e) {
      outcome = `THROWS: ${String((e as Error).message).split("\n").slice(0,3).join(" | ")}`;
    }
    console.log(`${t.name}(${JSON.stringify(args)}) => ${outcome}`);
  }
}
