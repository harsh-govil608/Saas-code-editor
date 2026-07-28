import { describe, it, expect } from "vitest";
import { stripTypes } from "../client-runner";

// stripTypes is the light TS→JS pass used before running TypeScript in the browser
// Web Worker. These lock in its behaviour on the common cases.
describe("stripTypes", () => {
  it("removes parameter type annotations", () => {
    const out = stripTypes("function add(a: number, b: number) { return a + b; }");
    expect(out).not.toContain(": number");
    expect(out).toContain("function add(a, b)");
  });

  it("removes interface and type-alias declarations", () => {
    const out = stripTypes("interface User { id: number } type Id = string; const x = 1;");
    expect(out).not.toContain("interface User");
    expect(out).not.toContain("type Id");
    expect(out).toContain("const x = 1;");
  });

  it("removes generic type arguments on calls/declarations", () => {
    const out = stripTypes("const list = useState<Item[]>([]);");
    expect(out).not.toContain("<Item[]>");
    expect(out).toContain("useState([]);");
  });

  it("leaves plain JavaScript untouched", () => {
    const js = "const n = 10;\nconsole.log(n * 2);";
    expect(stripTypes(js)).toBe(js);
  });
});
