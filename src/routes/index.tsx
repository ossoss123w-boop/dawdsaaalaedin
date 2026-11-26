import { createFileRoute } from "@tanstack/react-router";
import { Diario } from "@/components/diario";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Diario />;
}
