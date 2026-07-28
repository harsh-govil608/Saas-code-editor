// Real, dependency-free JavaScript/TypeScript execution in a sandboxed Web Worker.
// Used because the public Piston API (emkc.org) became whitelist-only on 2026-02-15
// and now 401s, so server-side multi-language execution needs a hosted/whitelisted
// Piston instance. JS/TS, however, we can genuinely run right here in the browser —
// isolated from the DOM in a Worker, with console output captured and a hard timeout.

export interface RunResult {
  status: "completed" | "failed";
  output: string;
  error?: string;
  executionTime: number;
}

const WORKER_SRC = `
self.onmessage = function (e) {
  const logs = [];
  const fmt = (a) => {
    try {
      return typeof a === "object" ? JSON.stringify(a) : String(a);
    } catch { return String(a); }
  };
  const console = {
    log: (...a) => logs.push(a.map(fmt).join(" ")),
    error: (...a) => logs.push(a.map(fmt).join(" ")),
    warn: (...a) => logs.push(a.map(fmt).join(" ")),
    info: (...a) => logs.push(a.map(fmt).join(" ")),
  };
  try {
    const fn = new Function("console", e.data);
    const ret = fn(console);
    self.postMessage({ ok: true, output: logs.join("\\n"), ret: ret === undefined ? undefined : fmt(ret) });
  } catch (err) {
    self.postMessage({ ok: false, output: logs.join("\\n"), error: (err && err.stack) ? String(err.stack) : String(err) });
  }
};
`;

// Extremely light TS→JS: strip the most common type-only syntax so simple TS runs.
// (For anything beyond this, the user should pick JavaScript or use a server runtime.)
// Exported for unit testing.
export function stripTypes(code: string): string {
  return code
    // remove `: type` annotations on params/vars (best-effort, up to , ) = { ; newline)
    .replace(/:\s*[A-Za-z0-9_<>\[\]\|&., ]+(?=[),=;{\n])/g, "")
    // remove `interface X { ... }` and `type X = ...;`
    .replace(/\binterface\s+\w+\s*\{[^}]*\}/g, "")
    .replace(/\btype\s+\w+\s*=\s*[^;\n]+;?/g, "")
    // remove generic type args on calls/decls like foo<Bar>(
    .replace(/<[A-Za-z0-9_,\s\[\]<>]+>(?=\s*[\(=])/g, "");
}

export function runClientSide(code: string, language: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const start = Date.now();
    const source = language === "typescript" ? stripTypes(code) : code;

    let worker: Worker | null = null;
    let done = false;
    const finish = (r: Omit<RunResult, "executionTime">) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (worker) worker.terminate();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      resolve({ ...r, executionTime: Date.now() - start });
    };

    const timer = setTimeout(
      () => finish({ status: "failed", output: "", error: "Execution timed out (5s)." }),
      5000
    );

    let blobUrl = "";
    try {
      blobUrl = URL.createObjectURL(new Blob([WORKER_SRC], { type: "application/javascript" }));
      worker = new Worker(blobUrl);
      worker.onmessage = (ev: MessageEvent) => {
        const d = ev.data;
        const output = [d.output, d.ret !== undefined ? "=> " + d.ret : ""].filter(Boolean).join("\n");
        finish(d.ok ? { status: "completed", output } : { status: "failed", output: d.output, error: d.error });
      };
      worker.onerror = (ev) => finish({ status: "failed", output: "", error: ev.message });
      worker.postMessage(source);
    } catch (err) {
      finish({ status: "failed", output: "", error: err instanceof Error ? err.message : "Failed to start runner" });
    }
  });
}
