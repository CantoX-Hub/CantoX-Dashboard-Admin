import { AiOutlineHome } from "react-icons/ai";
import { HiOutlineTemplate } from "react-icons/hi";
import { MdOutlineSettings } from "react-icons/md";
import type { NavSection } from "@/types";

export const navSections: NavSection[] = [
  {
    title: null,
    items: [
      { id: "dashboard", label: "Dashboard", icon: AiOutlineHome, path: "/" },
      { id: "templates", label: "Templates", icon: HiOutlineTemplate, path: "/templates" },
    ],
  },
  {
    title: "Account",
    items: [{ id: "settings", label: "Settings", icon: MdOutlineSettings, path: "/settings" }],
  },
];

/** First path segment → nav id and header label */
export function routeInfo(pathname: string): { id: string; label: string } {
  const seg = pathname.split("/")[1] ?? "";
  if (seg === "templates") return { id: "templates", label: "Templates" };
  if (seg === "settings") return { id: "settings", label: "Settings" };
  return { id: "dashboard", label: "Dashboard" };
}
