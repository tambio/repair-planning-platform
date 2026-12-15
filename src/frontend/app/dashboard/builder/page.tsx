import Link from "next/link";

export default function BuilderDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-block rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-blue-700">
          Бригадир
        </span>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Кабинет бригадира
        </h1>
        <p className="mt-3 text-slate-600">
          Раздел в разработке. Здесь появятся проекты, сметы, план работ и
          контроль расходов.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          На главную
        </Link>
      </section>
    </main>
  );
}
