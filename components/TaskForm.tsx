"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { type Priority, type Category, type Todo, categoryLabel, priorityLabel } from "@/types/todo";

export default function TaskForm() {
  const [inputText, setInputText] = useState("");
  const [inputPriority, setInputPriority] = useState<Priority>("medium");
  const [inputDueDate, setInputDueDate] = useState("");
  const [inputCategory, setInputCategory] = useState<Category>("other");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleSubmit = () => {
    const text = inputText.trim();
    if (!text) return;

    setIsSubmitting(true);

    try {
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

      // 既存のタスクを読み込む
      const saved = localStorage.getItem("todos");
      const existingTodos = saved ? JSON.parse(saved) : [];
      const updatedTodos = [newTodo, ...existingTodos];

      // localStorage に保存
      localStorage.setItem("todos", JSON.stringify(updatedTodos));
      localStorage.setItem("lastAddedId", newId);

      // トップページに戻る
      router.push("/");
    } catch (error) {
      console.error("Error saving todo:", error);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-2xl">
        {/* ヘッダー */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-green-600 hover:text-green-700 font-medium text-sm mb-4 transition-colors"
          >
            <span>←</span>
            <span>戻る</span>
          </Link>
          <h1 className="text-4xl font-bold text-green-900 tracking-tight">
            新しいタスクを追加
          </h1>
        </div>

        {/* フォームエリア */}
        <div className="bg-white rounded-2xl shadow-md border border-green-200 p-8">
          <div className="flex gap-3 mb-6">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="タスクを入力..."
              className="flex-1 text-lg text-green-900 placeholder-green-400 outline-none bg-transparent border-b-2 border-green-200 pb-2 focus:border-green-600 transition-colors"
              autoFocus
            />
          </div>

          {/* 詳細設定 */}
          <div className="space-y-6">
            {/* カテゴリ選択 */}
            <div>
              <label className="block text-sm font-semibold text-green-700 mb-3">
                カテゴリを選択
              </label>
              <div className="flex gap-3">
                {(["work", "private", "other"] as Category[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setInputCategory(cat)}
                    className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                      inputCategory === cat
                        ? "bg-green-600 text-white"
                        : "bg-green-50 text-green-700 border-2 border-green-200 hover:border-green-400"
                    }`}
                  >
                    {categoryLabel[cat].icon} {categoryLabel[cat].label}
                  </button>
                ))}
              </div>
            </div>

            {/* 優先度選択 */}
            <div>
              <label className="block text-sm font-semibold text-green-700 mb-3">
                優先度を選択
              </label>
              <div className="flex gap-3">
                {(["high", "medium", "low"] as Priority[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setInputPriority(p)}
                    className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                      inputPriority === p
                        ? "bg-green-600 text-white"
                        : "bg-green-50 text-green-700 border-2 border-green-200 hover:border-green-400"
                    }`}
                  >
                    {p === "high" ? "🔴 高" : p === "medium" ? "🟡 中" : "🟢 低"}
                  </button>
                ))}
              </div>
            </div>

            {/* 締め切り日 */}
            <div>
              <label className="block text-sm font-semibold text-green-700 mb-3">
                締め切り日（オプション）
              </label>
              <input
                type="date"
                value={inputDueDate}
                onChange={(e) => setInputDueDate(e.target.value)}
                className="w-full px-4 py-3 text-lg border-2 border-green-200 rounded-lg outline-none bg-white text-green-900 hover:border-green-400 focus:border-green-600 transition-colors"
              />
            </div>
          </div>

          {/* 登録ボタン */}
          <div className="mt-8 flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={!inputText.trim() || isSubmitting}
              className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-100 disabled:text-green-300 text-white font-semibold rounded-xl transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? "登録中..." : "タスクを登録"}
            </button>
            <Link
              href="/"
              className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-all duration-200"
            >
              キャンセル
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
