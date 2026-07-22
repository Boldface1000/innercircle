import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/TopBar";
import { Hero } from "@/components/Hero";
import { GridGallery } from "@/components/GridGallery";
import { PremiumFeed } from "@/components/PremiumFeed";
import { ChatPanel } from "@/components/ChatPanel";
import { Membership } from "@/components/Membership";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Inner Circle — Paige Bueckers" },
      {
        name: "description",
        content:
          "An exclusive members-only platform for the Paige fanbase. Access, content, and community.",
      },
      { property: "og:title", content: "Paige Bueckers' - The Inner Circle" },
      {
        property: "og:description",
        content: "An exclusive members-only platform for Paige's fanbase.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <TopBar />
      <main>
        <Hero />
        <GridGallery />
        <Membership />
        <PremiumFeed />
        <ChatPanel />
      </main>
      <Footer />
    </div>
  );
}
