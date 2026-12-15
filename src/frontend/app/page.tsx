"use client";

import { useRouter } from "next/navigation";
import { HardHat, Home } from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  const handleSelectRole = (role: "builder" | "client") => {
    // Перекидываем на страницу логина с параметром роли
    router.push(`/login?role=${role}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      
      {/* Шапка */}
      <div className="text-center mb-12">

        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
          <span className="text-blue-600">Kontrol.</span>
        </h1>
        <p className="text-lg text-slate-600">
          Умное управление ремонтом. От сметы до готового результата.
        </p>
      </div>

      {/* Карточки выбора роли */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
        
        {/* Карточка Бригадира */}
        <div 
          onClick={() => handleSelectRole("builder")}
          className="group cursor-pointer bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-500 transition-all duration-300 flex flex-col items-center text-center"
        >
          <div className="bg-blue-100 p-6 rounded-full mb-6 group-hover:scale-110 transition-transform">
            <HardHat className="w-12 h-12 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Я Бригадир</h2>
          <p className="text-slate-500 mb-6">
            Создавайте сметы, планируйте графики с помощью ИИ и управляйте проектами.
          </p>
          <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold group-hover:bg-blue-700 transition-colors">
            Войти как Бригадир
          </button>
        </div>

        {/* Карточка Заказчика */}
        <div 
          onClick={() => handleSelectRole("client")}
          className="group cursor-pointer bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-green-500 transition-all duration-300 flex flex-col items-center text-center"
        >
          <div className="bg-green-100 p-6 rounded-full mb-6 group-hover:scale-110 transition-transform">
            <Home className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Я Заказчик</h2>
          <p className="text-slate-500 mb-6">
            Следите за расходами, смотрите список покупок и контролируйте бюджет.
          </p>
          <button className="w-full py-3 bg-green-600 text-white rounded-xl font-semibold group-hover:bg-green-700 transition-colors">
            Войти как Заказчик
          </button>
        </div>

      </div>
    </div>
  );
}
