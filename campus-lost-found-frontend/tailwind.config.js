/** @type {import("tailwindcss").Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          navy: "hsl(var(--primary-navy))",
          blue: "hsl(var(--primary-blue))",
          hover: "hsl(var(--primary-blue-hover))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        lost: {
          DEFAULT: "hsl(var(--lost))",
          soft: "hsl(var(--lost-soft))",
          foreground: "hsl(var(--lost-foreground))",
        },
        found: {
          DEFAULT: "hsl(var(--found))",
          soft: "hsl(var(--found-soft))",
          foreground: "hsl(var(--found-foreground))",
        },
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        status: {
          active: "hsl(var(--status-active))",
          activeForeground: "hsl(var(--status-active-foreground))",
          resolved: "hsl(var(--status-resolved))",
          resolvedForeground: "hsl(var(--status-resolved-foreground))",
          closed: "hsl(var(--status-closed))",
          closedForeground: "hsl(var(--status-closed-foreground))",
          expired: "hsl(var(--status-expired))",
          expiredForeground: "hsl(var(--status-expired-foreground))",
          hidden: "hsl(var(--status-hidden))",
          hiddenForeground: "hsl(var(--status-hidden-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        card: "0 1px 2px hsl(214 32% 32% / 0.06), 0 10px 28px hsl(214 32% 32% / 0.07)",
        raised: "0 18px 45px hsl(214 40% 26% / 0.16)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
