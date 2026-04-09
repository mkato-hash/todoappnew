"use client";

import { useState, useEffect, useRef, useMemo } from "react";

type Priority = "high" | "medium" | "low";
type Category = "work" | "private" | "other";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  priority?: Priority;
  dueDate?: string;
  category?: Category;
};

type FilterState = {
  category: Category | "all";
  priority: Priority | "all";
  status: "all" | "active" | "completed";
};

const migrateTodo = (raw: unknown): Todo => {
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

const categoryLabel: Record<Category, { label: string; icon: string; color: string; textColor: string }> = {
  work: { label: "仕事", icon: "💼", color: "bg-blue-100", textColor: "text-blue-700" },
  private: { label: "プライベート", icon: "🏠", color: "bg-purple-100", textColor: "text-purple-700" },
  other: { label: "その他", icon: "📌", color: "bg-slate-100", textColor: "text-slate-600" },
};

const priorityLabel: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const priorityColor: Record<Priority, string> = {
  high: "bg-red-400",
  medium: "bg-yellow-400",
  low: "bg-green-300",
};

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState("");
  const [inputPriority, setInputPriority] = useState<Priority>("medium");
  const [inputDueDate, setInputDueDate] = useState("");
  const [inputCategory, setInputCategory] = useState<Category>("other");
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<FilterState>({ category: "all", priority: "all", status: "all" });
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [completingIds, setComplementingIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTodos(Array.isArray(parsed) ? parsed.map(migrateTodo) : []);
      } catch {
        // 破損したデータは無視
      }
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("todos", JSON.stringify(todos));
    }
  }, [todos, mounted]);

  const filteredTodos = useMemo(() => {
    return todos.filter((t) => {
      const matchCategory = filter.category === "all" || t.category === filter.category;
      const matchPriority = filter.priority === "all" || t.priority === filter.priority;
      const matchStatus =
        filter.status === "all" ||
        (filter.status === "active" && !t.completed) ||
        (filter.status === "completed" && t.completed);
      return matchCategory && matchPriority && matchStatus && !deletingIds.has(t.id);
    });
  }, [todos, filter, deletingIds]);

  const addTodo = () => {
    const text = inputText.trim();
    if (!text) return;
    const newId = crypto.randomUUID();
    const newTodo: Todo = {
      id: newId,
      text,
      completed: false,
      createdAt: Date.now(),
      priority: inputPriority,
      dueDate: inputDueDate || undefined,
      category: inputCategory,
    };
    setNewIds((prev) => new Set(prev).add(newId));
    setTodos((prev) => [newTodo, ...prev]);
    setInputText("");
    setInputDueDate("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string) => {
    setComplementingIds((prev) => new Set(prev).add(id));
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id));
  };

  const handleAnimationEnd = (id: string, type: "enter" | "complete" | "delete") => {
    if (type === "enter") {
      setNewIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } else if (type === "complete") {
      setComplementingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } else if (type === "delete") {
      setTodos((prev) => prev.filter((t) => t.id !== id));
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const rate = todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;
  const remaining = todos.filter((t) => !t.completed).length;
  const total = todos.length;

  const isDueSoon = (dueDate?: string): boolean => {
    if (!dueDate) return false;
    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 2 && diffDays >= 0;
  };

  const isOverdue = (dueDate?: string): boolean => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date(new Date().toDateString());
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${year}/${month}/${day}`;
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-2xl">
        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-green-900 tracking-tight">
            ToDo リスト
          </h1>
          {total > 0 && (
            <p className="mt-3 text-sm text-green-700">
              {total}件中 <span className="text-green-600 font-semibold">{remaining}件</span> 残っています
            </p>
          )}

          {/* 完了率グラフ */}
          {total > 0 && (
            <div className="mt-6 flex items-center justify-center gap-8">
              {/* プログレスバー */}
              <div className="flex-1 max-w-xs">
                <div className="h-2 bg-green-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all duration-700 ease-out"
                    style={{ width: `${rate}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-green-700 font-medium">{rate}% 完了</p>
              </div>

              {/* 円グラフ */}
              <svg width="80" height="80" viewBox="0 0 80 80" className="flex-shrink-0">
                <circle cx="40" cy="40" r="32" fill="none" stroke="#dcfce7" strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 - (rate / 100) * 2 * Math.PI * 32}`}
                  strokeLinecap="round"
                  transform="rotate(-90 40 40)"
                  style={{ transition: "stroke-dashoffset 0.7s ease-out" }}
                />
                <text x="40" y="46" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#16a34a">
                  {rate}%
                </text>
              </svg>
            </div>
          )}
        </div>

        {/* 入力エリア */}
        <div className="bg-white rounded-2xl shadow-md border border-green-200 p-5 mb-6">
          <div className="flex gap-3 mb-4">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              placeholder="新しいタスクを入力..."
              className="flex-1 text-sm text-green-900 placeholder-green-400 outline-none bg-transparent"
            />
            <button
              onClick={addTodo}
              disabled={!inputText.trim()}
              className="px-5 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-100 disabled:text-green-300 text-white text-sm font-medium rounded-xl transition-all duration-200 cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              追加
            </button>
          </div>

          {/* 詳細設定行 */}
          <div className="flex flex-wrap gap-3 items-end">
            {/* カテゴリ選択 */}
            <div className="flex-1 min-w-[120px]">
              <label className="block text-xs font-medium text-green-700 mb-1">カテゴリ</label>
              <select
                value={inputCategory}
                onChange={(e) => setInputCategory(e.target.value as Category)}
                className="w-full px-3 py-2 text-sm border border-green-200 rounded-lg outline-none bg-white text-green-900 hover:border-green-400 focus:border-green-600"
              >
                <option value="work">💼 仕事</option>
                <option value="private">🏠 プライベート</option>
                <option value="other">📌 その他</option>
              </select>
            </div>

            {/* 優先度選択 */}
            <div className="flex-1 min-w-[120px]">
              <label className="block text-xs font-medium text-green-700 mb-1">優先度</label>
              <div className="flex gap-2">
                {(["high", "medium", "low"] as Priority[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setInputPriority(p)}
                    className={`flex-1 py-2 px-2 text-xs font-medium rounded-lg transition-all ${
                      inputPriority === p
                        ? "bg-green-600 text-white"
                        : "bg-white border border-green-200 text-green-700 hover:border-green-400"
                    }`}
                  >
                    {priorityLabel[p]}
                  </button>
                ))}
              </div>
            </div>

            {/* 締め切り日 */}
            <div className="flex-1 min-w-[120px]">
              <label className="block text-xs font-medium text-green-700 mb-1">締め切り</label>
              <input
                type="date"
                value={inputDueDate}
                onChange={(e) => setInputDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-green-200 rounded-lg outline-none bg-white text-green-900 hover:border-green-400 focus:border-green-600"
              />
            </div>
          </div>
        </div>

        {/* フィルターバー */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-200 p-4 mb-6">
          {/* カテゴリタブ */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {(["all", "work", "private", "other"] as (Category | "all")[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter({ ...filter, category: cat })}
                className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-all ${
                  filter.category === cat
                    ? "bg-green-600 text-white"
                    : "bg-green-50 text-green-700 border border-green-200 hover:border-green-400"
                }`}
              >
                {cat === "all" ? "すべて" : categoryLabel[cat as Category].label}
              </button>
            ))}
          </div>

          {/* 優先度・ステータスフィルター */}
          <div className="flex gap-4">
            <select
              value={filter.priority}
              onChange={(e) => setFilter({ ...filter, priority: e.target.value as Priority | "all" })}
              className="px-3 py-2 text-sm border border-green-200 rounded-lg outline-none bg-white text-green-900 hover:border-green-400 focus:border-green-600"
            >
              <option value="all">優先度: すべて</option>
              <option value="high">優先度: 高</option>
              <option value="medium">優先度: 中</option>
              <option value="low">優先度: 低</option>
            </select>

            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value as FilterState["status"] })}
              className="px-3 py-2 text-sm border border-green-200 rounded-lg outline-none bg-white text-green-900 hover:border-green-400 focus:border-green-600"
            >
              <option value="all">状態: すべて</option>
              <option value="active">状態: 残り</option>
              <option value="completed">状態: 完了済み</option>
            </select>
          </div>
        </div>

        {/* タスクリスト */}
        {filteredTodos.length === 0 ? (
          <div className="text-center py-16 text-green-400">
            <div className="text-5xl mb-3">📝</div>
            <p className="text-sm">{total === 0 ? "タスクがまだありません" : "フィルター条件に該当するタスクがありません"}</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 ${
                  newIds.has(todo.id) ? "todo-item-enter" : ""
                } ${deletingIds.has(todo.id) ? "todo-item-exit" : ""} ${
                  completingIds.has(todo.id) ? "todo-item-complete" : ""
                } ${
                  todo.completed
                    ? "border-green-100 opacity-60"
                    : "border-green-200 hover:border-green-300"
                }`}
                onAnimationEnd={(e) => {
                  if (e.animationName === "todo-enter") handleAnimationEnd(todo.id, "enter");
                  else if (e.animationName === "todo-complete") handleAnimationEnd(todo.id, "complete");
                  else if (e.animationName === "todo-exit") handleAnimationEnd(todo.id, "delete");
                }}
              >
                <div className="flex items-stretch">
                  {/* 優先度インジケーター */}
                  <div
                    className={`w-1 rounded-l-2xl ${priorityColor[todo.priority ?? "medium"]}`}
                  />

                  {/* コンテンツ */}
                  <div className="flex-1 flex items-center gap-3 px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                      className="todo-checkbox flex-shrink-0"
                      aria-label={`${todo.text} を完了にする`}
                    />

                    <div className="flex-1 min-w-0">
                      <span
                        className={`block text-sm transition-all duration-200 ${
                          todo.completed
                            ? "line-through text-green-400"
                            : "text-green-900"
                        }`}
                      >
                        {todo.text}
                      </span>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {/* カテゴリバッジ */}
                        <span
                          className={`text-xs px-2 py-1 rounded-md ${categoryLabel[todo.category ?? "other"].color} ${categoryLabel[todo.category ?? "other"].textColor}`}
                        >
                          {categoryLabel[todo.category ?? "other"].icon} {categoryLabel[todo.category ?? "other"].label}
                        </span>

                        {/* 締め切り */}
                        {todo.dueDate && (
                          <span
                            className={`text-xs px-2 py-1 rounded-md ${
                              isOverdue(todo.dueDate)
                                ? "bg-red-100 text-red-700 font-medium"
                                : isDueSoon(todo.dueDate)
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-green-100 text-green-700"
                            }`}
                          >
                            📅 {formatDate(todo.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 削除ボタン */}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="p-2 text-green-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-all duration-200 cursor-pointer flex-shrink-0"
                    aria-label={`${todo.text} を削除する`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* 完了済みをまとめて削除 */}
        {todos.some((t) => t.completed) && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setTodos((prev) => prev.filter((t) => !t.completed))}
              className="text-xs text-green-400 hover:text-red-400 transition-colors duration-200 cursor-pointer"
            >
              完了済みをすべて削除
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
