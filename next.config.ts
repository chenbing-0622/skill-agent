import type { NextConfig } from "next";

const config: NextConfig = {
  outputFileTracingIncludes: { "/api/chat": ["./skills/**/*"] },
};

export default config;
