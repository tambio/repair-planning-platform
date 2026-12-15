"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import {
  apiFetch,
  getProjects,
  getApiErrorMessage,
  PROJECT_STATUS_LABELS,
  UnauthorizedError,
  WORK_TYPE_LABELS,
  type Project,
} from "@/lib/api";

const STATUS_STYLES: Record<Project["status"], string> = {
  active: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
};

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(
    value,
  );
}

export default function ClientDashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);

  const refreshProjects = async () => {
    const result = await getProjects();
    if (result.ok) {
      setProjects(result.projects);
      setError(null);
    } else if (result.message) {
      setError(result.message);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    getProjects().then((result) => {
      if (cancelled) {
        return;
      }
      if (result.ok) {
        setProjects(result.projects);
        setError(null);
      } else if (result.message) {
        setError(result.message);
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleAcceptInvite = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setInviteError(null);
    setSuccessMessage(null);

    const code = inviteCode.trim();
    if (!code) {
      setInviteError("Введите код приглашения");
      return;
    }

    setIsAccepting(true);
    try {
      const response = await apiFetch(
        `/invites/${encodeURIComponent(code)}/accept`,
        { method: "POST" },
      );
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        setInviteError(
          getApiErrorMessage(payload, "Не удалось принять приглашение"),
        );
        return;
      }

      setInviteCode("");
      setSuccessMessage("Вы присоединились к проекту");
      setError(null);
      await refreshProjects();
    } catch (err) {
      if (!(err instanceof UnauthorizedError)) {
        setInviteError(
          "Не удалось подключиться к серверу. Проверьте, что бэкенд запущен.",
        );
      }
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-block rounded-full bg-green-100 px-4 py-1 text-sm font-medium text-green-700">
              Заказчик
            </span>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              Кабинет заказчика
            </h1>
            <p className="mt-1 text-slate-600">
              Проекты, в которых вы участвуете как заказчик.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-white hover:text-slate-800"
          >
            На главную
          </Link>
        </header>

        <section className="mb-6 rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Присоединиться к проекту
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Введите код приглашения, который передал бригадир.
          </p>

          <form
            onSubmit={handleAcceptInvite}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="invite-code" className="sr-only">
              Код приглашения
            </label>
            <input
              id="invite-code"
              value={inviteCode}
              onChange={(event) => setInviteCode(event.target.value)}
              className={INPUT_CLASS}
              placeholder="Введите код приглашения"
              autoComplete="off"
              autoCapitalize="characters"
            />
            <button
              type="submit"
              disabled={isAccepting}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAccepting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {isAccepting ? "Присоединяемся..." : "Присоединиться"}
            </button>
          </form>

          {inviteError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {inviteError}
            </p>
          )}

          {successMessage && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {successMessage}
            </p>
          )}
        </section>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <h2 className="mb-4 text-xl font-bold text-slate-900">Мои проекты</h2>

        {isLoading ? (
          <div className="flex items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Загрузка проектов...
          </div>
        ) : projects.length === 0 ? (
          !error && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <h3 className="text-lg font-semibold text-slate-800">
                Проектов пока нет
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Введите код приглашения выше, чтобы присоединиться к проекту
                бригадира.
              </p>
            </div>
          )
        ) : (
          <ul className="space-y-4">
            {projects.map((project) => (
              <li
                key={project.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-bold text-slate-900">
                    {project.title}
                  </h3>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      STATUS_STYLES[project.status] ?? "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {PROJECT_STATUS_LABELS[project.status] ?? project.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{project.address}</p>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-slate-400">Площадь</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {formatNumber(project.area)} м²
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Тип работ</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {WORK_TYPE_LABELS[project.work_type] ?? project.work_type}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Бюджет на материалы</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {formatNumber(project.material_budget)}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
