import { LayoutGrid, Settings } from "lucide-react";
import { PiCopySimple } from "react-icons/pi";
import type { NavSection } from "@/types";

// Same labels and icons as the website dashboard
export const navSections: NavSection[] = [
  {
    title: null,
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutGrid, path: "/" },
      { id: "templates", label: "Templates", icon: PiCopySimple, path: "/templates" },
    ],
  },
  {
    title: "Account",
    items: [{ id: "settings", label: "Settings", icon: Settings, path: "/settings" }],
  },
];

const allItems = navSections.flatMap((s) => s.items);

/** First path segment → nav item (id, label, icon) for the sidebar and breadcrumb */
export function routeInfo(pathname: string) {
  const seg = pathname.split("/")[1] ?? "";
  const id = seg === "templates" || seg === "settings" ? seg : "dashboard";
  return allItems.find((item) => item.id === id) ?? allItems[0]!;
}
