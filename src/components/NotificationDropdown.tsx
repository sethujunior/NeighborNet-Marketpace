import { Bell, MessageSquare, Package, Star, Info } from "lucide-react";
import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { notificationService } from "@/services";
import type { Notification } from "@/types";
import { cn } from "@/lib/utils";

const icons = { ORDER: Package, LISTING: MessageSquare, REVIEW: Star, SYSTEM: Info };

export function NotificationDropdown() {
  const [items, setItems] = useState<Notification[]>([]);
  useEffect(() => {
    notificationService.list().then(setItems);
  }, []);
  const unread = items.filter((n) => !n.read).length;
  const markAll = () => {
    items.forEach((n) => !n.read && notificationService.markRead(n.id));
    setItems((s) => s.map((n) => ({ ...n, read: true })));
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative rounded-full p-2 text-foreground transition hover:bg-muted"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground">
              {unread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="font-semibold">Notifications</span>
          <button onClick={markAll} className="text-xs font-medium text-secondary hover:underline">
            Mark all read
          </button>
        </div>
        <div className="max-h-80 overflow-auto">
          {items.map((n) => {
            const Icon = icons[n.type];
            return (
              <div
                key={n.id}
                className={cn(
                  "flex gap-3 border-b border-border px-4 py-3 last:border-0",
                  !n.read && "bg-accent/50",
                )}
              >
                <div className="mt-0.5 rounded-full bg-muted p-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{n.title}</div>
                  <div className="text-xs text-muted-foreground">{n.message}</div>
                </div>
              </div>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
