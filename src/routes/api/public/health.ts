import { createFileRoute } from "@tanstack/react-router";

// Lightweight uptime/health endpoint used by Cloudflare and external monitors.
// Safe to call anonymously — returns no PII.
export const Route = createFileRoute("/api/public/health")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json({
          ok: true,
          service: "inner-circle",
          ts: new Date().toISOString(),
        });
      },
    },
  },
});