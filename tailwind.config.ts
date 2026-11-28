import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#050505",
        panel: "#0C0D10",
        line: "#1C1E24",
        ink: "#F4F4F5",
        muted: "#8B8E98",
        faint: "#525560",
        ice: "#38BDF8",
        ok: "#22C55E",
      },
    },
  },
  plugins: [],
} satisfies Config;
