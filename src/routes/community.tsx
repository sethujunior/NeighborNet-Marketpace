import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, Megaphone, Newspaper, Wrench } from "lucide-react";
import { communityPosts } from "@/data/mock";
import { DemoBadge } from "@/components/common";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community Board — NeighbourNet" },
      {
        name: "description",
        content: "Announcements, events, local services and updates from your campus community.",
      },
      { property: "og:title", content: "Community Board — NeighbourNet" },
      { property: "og:description", content: "Announcements, events and local services near you." },
    ],
  }),
  component: Community,
});

const types = [
  { key: "All", icon: Newspaper },
  { key: "Announcement", icon: Megaphone },
  { key: "Event", icon: CalendarDays },
  { key: "Service", icon: Wrench },
  { key: "Update", icon: Newspaper },
];

function Community() {
  const [f, setF] = useState("All");
  const posts = communityPosts.filter((p) => f === "All" || p.type === f);
  return (
    <div className="container-page py-10">
      <div className="flex items-center gap-3">
        <h1 className="text-3xl font-bold">Community board</h1>
        <DemoBadge />
      </div>
      <p className="mt-2 text-muted-foreground">
        What's happening around campus and in the neighbourhood.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t.key}
            onClick={() => setF(t.key)}
            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium ${f === t.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
          >
            <t.icon className="h-4 w-4" />
            {t.key}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <article
            key={p.id}
            className="card-surface flex flex-col p-5 transition hover:shadow-lift"
          >
            <span className="w-fit rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
              {p.type}
            </span>
            <h3 className="mt-3 text-lg font-semibold">{p.title}</h3>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.body}</p>
            <div className="mt-4 flex justify-between text-xs text-muted-foreground">
              <span>{p.author}</span>
              <span>
                {new Date(p.date).toLocaleDateString("en-ZA", { day: "numeric", month: "short" })}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
