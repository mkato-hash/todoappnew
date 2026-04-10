export type Priority = "high" | "medium" | "low";
export type Category = "work" | "private" | "other";

export type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  priority?: Priority;
  dueDate?: string;
  category?: Category;
};

export type FilterState = {
  category: Category | "all";
  priority: Priority | "all";
  status: "all" | "active" | "completed";
};

export const migrateTodo = (raw: unknown): Todo => {
  const t = raw as Partial<Todo>;
  return {
    id: t.id ?? crypto.randomUUID(),
    text: t.text ?? "",
    completed: t.completed ?? false,
    createdAt: t.createdAt ?? Date.now(),
    priority: t.priority ?? "medium",
    dueDate: t.dueDate,
    category: t.category ?? "other",
  };
};

export const categoryLabel: Record<Category, { label: string; icon: string; color: string; textColor: string }> = {
  work: { label: "仕事", icon: "💼", color: "bg-blue-100", textColor: "text-blue-700" },
  private: { label: "プライベート", icon: "🏠", color: "bg-purple-100", textColor: "text-purple-700" },
  other: { label: "その他", icon: "📌", color: "bg-slate-100", textColor: "text-slate-600" },
};

export const priorityLabel: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

export const priorityColor: Record<Priority, string> = {
  high: "bg-red-400",
  medium: "bg-yellow-400",
  low: "bg-green-300",
};
