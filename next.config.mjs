/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@libsql/client"],
  // the dev-only badge sat over the sidebar and the mobile tab bar, which made dev screenshots misleading
  devIndicators: false,
  async headers() {
    return [
      // the worker file must always be re-checked, or an update would never reach installed apps
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
  webpack(config) {
    // revision notes are plain Markdown files under /content/notes, imported as text
    config.module.rules.push({ test: /\.md$/, type: "asset/source" });
    return config;
  },
};
export default nextConfig;
