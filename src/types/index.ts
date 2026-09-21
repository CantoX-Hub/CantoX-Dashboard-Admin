export type EventStatus = "planning" | "ongoing" | "upcoming" | "completed";

export interface WeddingEvent {
  id: string;
  couple: string;
  date: string;
  venue: string;
  status: EventStatus;
  guests: number;
  confirmed: number;
}

export interface StatMetric {
  key: string;
  label: string;
  value: number;
  delta: number; // percentage change vs previous period
  trend: number[]; // sparkline series
  tone: "success" | "warning" | "info";
}

export interface TemplateItem {
  id: string;
  name: string;
  tag: string;
  premium: boolean;
  cover: string; // css background (gradient placeholder)
  rating: number;
}

export type TodoStatus = "todo" | "in_progress" | "done";

export interface Todo {
  id: string;
  title: string;
  due: string;
  status: TodoStatus;
}
