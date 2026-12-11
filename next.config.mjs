/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    // revision notes are plain Markdown files under /content/notes, imported as text
    config.module.rules.push({ test: /\.md$/, type: "asset/source" });
    return config;
  },
};
export default nextConfig;
