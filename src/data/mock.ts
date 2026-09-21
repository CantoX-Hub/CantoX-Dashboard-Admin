import type { StatMetric, TemplateItem, Todo, WeddingEvent } from "../types";

export const stats: StatMetric[] = [
  {
    key: "total",
    label: "Total events",
    value: 12,
    delta: 8,
    trend: [4, 6, 5, 8, 7, 10, 12],
    tone: "info",
  },
  {
    key: "ongoing",
    label: "Ongoing events",
    value: 5,
    delta: 12,
    trend: [2, 3, 3, 4, 4, 5, 5],
    tone: "warning",
  },
  {
    key: "upcoming",
    label: "Upcoming events",
    value: 7,
    delta: -3,
    trend: [8, 7, 9, 6, 7, 7, 7],
    tone: "success",
  },
];

export const templates: TemplateItem[] = [
  {
    id: "gold-black",
    name: "Gold & Black",
    tag: "Luxury",
    premium: true,
    cover: "linear-gradient(135deg, #201a12 0%, #3b2f1c 100%)",
    rating: 4.8,
  },
  {
    id: "editorial-noir",
    name: "Editorial Noir",
    tag: "Modern",
    premium: false,
    cover: "linear-gradient(135deg, #14161f 0%, #2a2f3f 100%)",
    rating: 4.6,
  },
  {
    id: "blush-floral",
    name: "Blush Floral",
    tag: "Romantic",
    premium: true,
    cover: "linear-gradient(135deg, #f3e3e0 0%, #e8c9c2 100%)",
    rating: 4.9,
  },
];

export const todos: Todo[] = [
  { id: "t1", title: "Confirm the venue walkthrough", due: "Today", status: "in_progress" },
  { id: "t2", title: "Send RSVP reminders to pending guests", due: "Tomorrow", status: "todo" },
  { id: "t3", title: "Review caterer's final menu", due: "Fri", status: "todo" },
  { id: "t4", title: "Finalize seating for Table 1–6", due: "Sat", status: "todo" },
  { id: "t5", title: "Book the entertainment", due: "Done", status: "done" },
];

export const events: WeddingEvent[] = [
  {
    id: "e1",
    couple: "Ada & Chidi",
    date: "2026-10-18",
    venue: "Eko Signature, Lagos",
    status: "ongoing",
    guests: 300,
    confirmed: 210,
  },
  {
    id: "e2",
    couple: "Zara & Musa",
    date: "2026-11-02",
    venue: "The Wings, Abuja",
    status: "upcoming",
    guests: 180,
    confirmed: 96,
  },
  {
    id: "e3",
    couple: "Ife & Tobi",
    date: "2026-12-14",
    venue: "Landmark, Lagos",
    status: "planning",
    guests: 250,
    confirmed: 40,
  },
];

export const planner = {
  name: "Precious A.",
  role: "Event Planner",
  avatar: "",
  activeWeddings: 5,
  maxWeddings: 10,
};
