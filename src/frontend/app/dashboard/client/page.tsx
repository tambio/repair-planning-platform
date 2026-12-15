import Link from "next/link";

export default function ClientDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-block rounded-full bg-green-100 px-4 py-1 text-sm font-medium text-green-700">
          Заказчик
        </span>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Кабинет заказчика
        </h1>
        <p className="mt-3 text-slate-600">
          Раздел в разработке. Здесь появятся список покупок, расходы и
          аналитика по проекту.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-700"
        >
          На главную
        </Link>
      </section>
    </main>
  );
}
