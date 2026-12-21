import path from "node:path";
import type { NextConfig } from "next";

// The client imports the functional model from ../FunctionalModel_Assignment4,
// so the project root for bundling and file tracing is the repository folder
const repositoryRoot = path.join(__dirname, "..");

const nextConfig: NextConfig = {
  turbopack: { root: repositoryRoot },
  outputFileTracingRoot: repositoryRoot,
};

export default nextConfig;
