import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"], theme: { extend: { colors: { background: "#f8f8f5", foreground: "#153c35", primary: "#246b55", muted: "#edf2ee", border: "#e8ece8" }, fontFamily: { sans: ["Arial", "Helvetica", "sans-serif"] } } }, plugins: [] } satisfies Config;
