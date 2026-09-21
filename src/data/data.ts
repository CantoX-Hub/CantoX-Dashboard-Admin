import { AiOutlineHome } from "react-icons/ai";
import { MdOutlineSettings } from "react-icons/md";
import type { NavSection } from "../types/common.types";


export const navSections: NavSection[] = [
  {
    title: null,
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: AiOutlineHome,
        path: "/",
      },
    ],
  },

  {
    title: "",
    items: [
      {
        id: "setting",
        label: "Setting",
        icon: MdOutlineSettings,
        path: "/settings",
      }
 
    ],
  },
];

export const ROUTE_LABELS: Record<string, string> = {
  "/": "Dashboard",
  "/settings": "Settings",

};

