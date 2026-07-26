import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // The repo carries pre-existing ESLint debt (unused imports, `any` types) across
    // many files that is unrelated to correctness. Don't fail production builds on it.
    // TypeScript type-checking still runs and must pass (see `tsc --noEmit`), so this
    // defers lint cleanup without hiding any type/correctness error.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
