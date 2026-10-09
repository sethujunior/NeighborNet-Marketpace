import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap, Home, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — NeighbourNet Marketplace" },
      {
        name: "description",
        content:
          "NeighbourNet connects university students, faculty, local vendors and residents to trade affordably.",
      },
      { property: "og:title", content: "About — NeighbourNet Marketplace" },
      {
        property: "og:description",
        content: "Connecting students, vendors and residents to trade affordably.",
      },
    ],
  }),
  component: () => (
    <div className="container-page py-14">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold">Built for neighbours, by neighbours</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          NeighbourNet is a community marketplace connecting university students, faculty, local
          vendors and nearby residents — so affordable goods and services change hands close to
          home.
        </p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: GraduationCap,
            t: "Students",
            d: "Sell textbooks, buy affordable tech and earn from side hustles.",
          },
          {
            icon: Store,
            t: "Vendors",
            d: "Reach thousands of local customers with your own storefront.",
          },
          {
            icon: Home,
            t: "Residents",
            d: "Declutter, discover services and support your neighbourhood.",
          },
        ].map((x) => (
          <div key={x.t} className="card-surface p-6">
            <x.icon className="h-8 w-8 text-secondary" />
            <h3 className="mt-3 text-lg font-semibold">{x.t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{x.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 text-center">
        <Button asChild variant="emerald" size="lg">
          <Link to="/register">Join NeighbourNet</Link>
        </Button>
      </div>
    </div>
  ),
});
