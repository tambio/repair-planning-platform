export type Role = "builder" | "client";

export type ProjectStatus = "active" | "completed";
export type WorkType = "cosmetic" | "capital" | "designer";

export type Project = {
  id: number;
  title: string;
  address: string;
  area: number;
  work_type: WorkType;
  start_date: string;
  material_budget: number;
  invite_code: string | null;
  status: ProjectStatus;
  builder_id: number | null;
  client_id: number | null;
  created_at: string | null;
};

export type ProjectsResult =
  | { ok: true; projects: Project[] }
  | { ok: false; message: string | null };

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Активный",
  completed: "Завершён",
};

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  cosmetic: "Косметический",
  capital: "Капитальный",
  designer: "Дизайнерский",
};

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class UnauthorizedError extends Error {
  constructor() {
    super("Требуется авторизация");
    this.name = "UnauthorizedError";
  }
}

export function normalizeRole(value: string | null | undefined): Role {
  return value === "client" ? "client" : "builder";
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(options.headers);

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      localStorage.removeItem("role");
      window.location.replace("/login");
    }
    throw new UnauthorizedError();
  }

  return response;
}

export async function getProjects(): Promise<ProjectsResult> {
  try {
    const response = await apiFetch("/projects");
    const payload: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        message: getApiErrorMessage(payload, "Не удалось загрузить проекты"),
      };
    }

    return {
      ok: true,
      projects: Array.isArray(payload) ? (payload as Project[]) : [],
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, message: null };
    }
    return {
      ok: false,
      message:
        "Не удалось подключиться к серверу. Проверьте, что бэкенд запущен.",
    };
  }
}

export function getApiErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "object" && payload !== null && "detail" in payload) {
    const detail = (payload as { detail?: unknown }).detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      for (const item of detail) {
        if (typeof item === "string") {
          return item;
        }
        if (typeof item === "object" && item !== null && "msg" in item) {
          const message = (item as { msg?: unknown }).msg;
          if (typeof message === "string") {
            return message.replace(/^Value error,\s*/i, "");
          }
        }
      }
    }
  }

  return fallback;
}
