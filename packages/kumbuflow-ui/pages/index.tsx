'use client';

import Layout from "../components/Layout";
import Link from "next/link";

export default function Home() {
  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in flex flex-col gap-8">
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-8 sm:p-10 border border-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.1)]">
          {/* Decorative glows */}
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-orange-600/10 blur-[100px] pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 tracking-wider uppercase">
              Bem-vindo ao Futuro do ERP
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white leading-tight tracking-tight">
              Olá, pronto para gerir o KumbuFlow?
            </h1>
            <p className="mt-3 text-slate-400 text-sm sm:text-base leading-relaxed">
              O sistema integrado de faturação e gestão de inventário otimizado para o mercado angolano. Aceda aos módulos rápidos abaixo para começar a faturar.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard" className="kf-btn kf-btn-primary py-2 px-5 text-xs inline-block">
                Aceder ao Painel Geral
              </Link>
              <Link href="/billing" className="kf-btn kf-btn-secondary py-2 px-5 text-xs border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-300 hover:text-white inline-block">
                Nova Fatura Simplificada
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight mb-4 ml-1">Atalhos e Recursos Rápidos</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Billing Card */}
            <div className="kf-card p-6 flex flex-col justify-between h-48">
              <div>
                <span className="text-3xl mb-3 block">📄</span>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">Faturação Simplificada</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Emita faturas simplificadas (FS) e pró-formas com comunicação imediata e sequências regulamentadas.
                </p>
              </div>
              <Link href="/billing" className="text-xs font-bold text-amber-600 hover:text-amber-500 inline-flex items-center gap-1.5 mt-4 transition-colors">
                Ir para Faturação <span>→</span>
              </Link>
            </div>

            {/* Inventory Card */}
            <div className="kf-card p-6 flex flex-col justify-between h-48">
              <div>
                <span className="text-3xl mb-3 block">📦</span>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">Controle de Inventário</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Gerencie produtos, consulte quantidades em stock real e emita alertas automáticos de níveis críticos.
                </p>
              </div>
              <Link href="/products" className="text-xs font-bold text-amber-600 hover:text-amber-500 inline-flex items-center gap-1.5 mt-4 transition-colors">
                Ir para Inventário <span>→</span>
              </Link>
            </div>

            {/* Reports Card */}
            <div className="kf-card p-6 flex flex-col justify-between h-48">
              <div>
                <span className="text-3xl mb-3 block">📈</span>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">Relatórios Analíticos</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Analise o desempenho de vendas mensais, top produtos faturados e a evolução da receita com tabelas dinâmicas.
                </p>
              </div>
              <Link href="/reports" className="text-xs font-bold text-amber-600 hover:text-amber-500 inline-flex items-center gap-1.5 mt-4 transition-colors">
                Ir para Relatórios <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
