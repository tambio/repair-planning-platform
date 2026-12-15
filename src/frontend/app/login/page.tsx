"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { API_URL, getApiErrorMessage, normalizeRole } from "@/lib/api";

type LoginResponse = {
  access_token: string;
  token_type: string;
  role: string;
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = normalizeRole(searchParams.get("role"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isBuilder = role === "builder";

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(getApiErrorMessage(payload, "Неверный email или пароль"));
        return;
      }

      const data = payload as Partial<LoginResponse>;
      if (!data.access_token) {
        setError("Сервер вернул некорректный ответ. Попробуйте ещё раз.");
        return;
      }

      const userRole = normalizeRole(data.role);
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("role", userRole);
      router.push(`/dashboard/${userRole}`);
    } catch {
      setError(
        "Не удалось подключиться к серверу. Проверьте, что бэкенд запущен.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 max-w-md w-full">
        <Link
          href="/"
          className="text-slate-400 hover:text-slate-600 mb-6 text-sm inline-flex items-center gap-2 transition-colors"
        >
          Назад
        </Link>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800 mb-2">Вход</h2>
          <p
            className={`font-medium ${isBuilder ? "text-blue-600" : "text-green-600"}`}
          >
            {isBuilder ? "Кабинет бригадира" : "Кабинет заказчика"}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Пароль
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 ${
              isBuilder
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {isSubmitting ? "Входим..." : "Войти"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Нет аккаунта?{" "}
          <Link
            href={`/register?role=${role}`}
            className="font-semibold text-blue-600 hover:underline"
          >
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </div>
  );
}

// Обертка нужна для Next.js, так как мы используем useSearchParams
export default function LoginPage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <LoginForm />
    </Suspense>
  );
}
