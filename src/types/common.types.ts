import type { ComponentType } from "react";

export interface NavItem {
  id: string;
  label: string;
  /** lucide-react or react-icons component */
  icon: ComponentType<{ size?: number | string; className?: string }>;
  path: string;
}

export interface NavSection {
  title: string | null;
  items: NavItem[];
}
