"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Copy, Loader2, Plus, X } from "lucide-react";

import {
  apiFetch,
  getProjects,
  getApiErrorMessage,
  PROJECT_STATUS_LABELS,
  UnauthorizedError,
  WORK_TYPE_LABELS,
  type Project,
  type WorkType,
} from "@/lib/api";

type ProjectForm = {
  title: string;
  address: string;
  area: string;
  work_type: WorkType;
  material_budget: string;
  start_date: string;
};

const EMPTY_FORM: ProjectForm = {
  title: "",
  address: "",
  area: "",
  work_type: "cosmetic",
  material_budget: "",
  start_date: "",
};

const WORK_TYPE_OPTIONS: WorkType[] = ["cosmetic", "capital", "designer"];

const STATUS_STYLES: Record<Project["status"], string> = {
  active: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
};

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(
    value,
  );
}

export default function BuilderDashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [form, setForm] = useState<ProjectForm>({ ...EMPTY_FORM });
  const [formError, setFormError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [copiedProjectId, setCopiedProjectId] = useState<number | null>(null);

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

  useEffect(() => {
    if (copiedProjectId === null) {
      return;
    }
    const timeoutId = window.setTimeout(() => setCopiedProjectId(null), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [copiedProjectId]);

  const updateForm = <K extends keyof ProjectForm>(
    field: K,
    value: ProjectForm[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const openCreateModal = () => {
    setForm({ ...EMPTY_FORM });
    setFormError(null);
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    if (isCreating) {
      return;
    }
    setIsCreateModalOpen(false);
    setFormError(null);
  };

  const handleCreateProject = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError(null);

    const area = Number(form.area);
    const materialBudget = Number(form.material_budget);

    if (!form.title.trim() || !form.address.trim()) {
      setFormError("Заполните название и адрес проекта");
      return;
    }
    if (!Number.isFinite(area) || area <= 0) {
      setFormError("Площадь должна быть больше 0");
      return;
    }
    if (!Number.isFinite(materialBudget) || materialBudget < 0) {
      setFormError("Бюджет на материалы не может быть отрицательным");
      return;
    }
    if (!form.start_date) {
      setFormError("Укажите дату начала");
      return;
    }

    setIsCreating(true);
    try {
      const response = await apiFetch("/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          address: form.address,
          area,
          work_type: form.work_type,
          material_budget: materialBudget,
          start_date: form.start_date,
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        setFormError(getApiErrorMessage(payload, "Не удалось создать проект"));
        return;
      }

      setIsCreateModalOpen(false);
      setForm({ ...EMPTY_FORM });
      setError(null);
      await refreshProjects();
    } catch (err) {
      if (!(err instanceof UnauthorizedError)) {
        setFormError(
          "Не удалось подключиться к серверу. Проверьте, что бэкенд запущен.",
        );
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyInviteCode = async (project: Project) => {
    if (!project.invite_code) {
      return;
    }
    try {
      await navigator.clipboard.writeText(project.invite_code);
      setCopiedProjectId(project.id);
    } catch {
      setError("Не удалось скопировать код. Скопируйте его вручную.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-block rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-blue-700">
              Бригадир
            </span>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              Кабинет бригадира
            </h1>
            <p className="mt-1 text-slate-600">
              Создавайте проекты и приглашайте заказчика по коду.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-white hover:text-slate-800"
            >
              На главную
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Новый проект
            </button>
          </div>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Загрузка проектов...
          </div>
        ) : projects.length === 0 ? (
          !error && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <h2 className="text-xl font-semibold text-slate-800">
                Проектов пока нет
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Создайте первый проект, чтобы получить код приглашения для
                заказчика.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                Новый проект
              </button>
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
                  <h2 className="text-xl font-bold text-slate-900">
                    {project.title}
                  </h2>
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

                <p className="mt-3 text-xs text-slate-400">
                  {project.client_id
                    ? "Заказчик подключён"
                    : "Заказчик ещё не подключён"}
                </p>

                <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-slate-500">
                      Код приглашения:
                    </span>
                    <code className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-sm font-semibold tracking-wider text-slate-800">
                      {project.invite_code ?? "—"}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyInviteCode(project)}
                    disabled={!project.invite_code}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {copiedProjectId === project.id ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Скопировано
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Скопировать код приглашения
                      </>
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-project-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl sm:p-8"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="new-project-title"
                  className="text-2xl font-bold text-slate-900"
                >
                  Новый проект
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Заполните основные параметры ремонта.
                </p>
              </div>
              <button
                type="button"
                onClick={closeCreateModal}
                aria-label="Закрыть"
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {formError}
              </p>
            )}

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label
                  htmlFor="project-title"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Название
                </label>
                <input
                  id="project-title"
                  required
                  value={form.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                  className={INPUT_CLASS}
                  placeholder="Ремонт квартиры"
                />
              </div>

              <div>
                <label
                  htmlFor="project-address"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Адрес
                </label>
                <input
                  id="project-address"
                  required
                  value={form.address}
                  onChange={(event) =>
                    updateForm("address", event.target.value)
                  }
                  className={INPUT_CLASS}
                  placeholder="ул. Абая, 10, кв. 5"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="project-area"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Площадь, м²
                  </label>
                  <input
                    id="project-area"
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={form.area}
                    onChange={(event) =>
                      updateForm("area", event.target.value)
                    }
                    className={INPUT_CLASS}
                    placeholder="68.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-work-type"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Тип работ
                  </label>
                  <select
                    id="project-work-type"
                    value={form.work_type}
                    onChange={(event) =>
                      updateForm("work_type", event.target.value as WorkType)
                    }
                    className={INPUT_CLASS}
                  >
                    {WORK_TYPE_OPTIONS.map((workType) => (
                      <option key={workType} value={workType}>
                        {WORK_TYPE_LABELS[workType]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="project-budget"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Бюджет на материалы
                  </label>
                  <input
                    id="project-budget"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.material_budget}
                    onChange={(event) =>
                      updateForm("material_budget", event.target.value)
                    }
                    className={INPUT_CLASS}
                    placeholder="1500000"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-start-date"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Дата начала
                  </label>
                  <input
                    id="project-start-date"
                    type="date"
                    required
                    value={form.start_date}
                    onChange={(event) =>
                      updateForm("start_date", event.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={isCreating}
                  className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreating && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {isCreating ? "Создаём..." : "Создать проект"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
