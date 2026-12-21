import { createFileRoute, redirect } from "@tanstack/react-router";

// Old beach pages now open as a card on the map.
export const Route = createFileRoute("/praias/$id")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/", search: { praia: params.id }, statusCode: 301 });
  },
});
