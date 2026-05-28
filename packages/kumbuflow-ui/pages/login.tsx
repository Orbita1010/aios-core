'use client';

import { useState } from 'react';
import { useRouter } from 'next/router';
import { Button, FormField, Form } from '@/components';
import { ApiClient } from '@/lib/api-client';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await ApiClient.login(username, password);
      router.push('/dashboard');
    } catch (err) {
      setError('Falha no login. Verifique suas credenciais.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Brand panel (Left Side) - Hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-950 relative overflow-hidden items-center justify-center p-12">
        {/* Decorative background glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-amber-500/10 blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-orange-600/10 blur-[100px] animate-pulse" />
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25" />

        <div className="relative z-10 max-w-md text-center lg:text-left">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 tracking-wider uppercase">
            ERP Lite Angola
          </span>
          <h1 className="mt-6 text-5xl font-extrabold text-white leading-tight">
            Gestão inteligente para o seu negócio.
          </h1>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            Controle faturação, clientes, inventário e relatórios numa única plataforma integrada e de alto desempenho.
          </p>
          <div className="mt-12 flex gap-4 items-center">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-slate-950 flex items-center justify-center text-[10px] font-bold text-white">K</div>
              <div className="w-8 h-8 rounded-full bg-orange-500 border-2 border-slate-950 flex items-center justify-center text-[10px] font-bold text-white">F</div>
            </div>
            <p className="text-xs font-semibold text-slate-400">
              Desenvolvido com tecnologia de ponta
            </p>
          </div>
        </div>
      </div>

      {/* Form panel (Right Side) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-20 bg-[rgb(var(--kf-bg))]">
        <div className="w-full max-w-md animate-fade-in">
          {/* Logo header for mobile */}
          <div className="text-center lg:text-left mb-8">
            <h2 className="text-3xl font-black bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent inline-block">
              KumbuFlow
            </h2>
            <p className="text-sm font-semibold text-slate-400 mt-1">Inicie sessão na sua conta</p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_10px_35px_rgba(15,23,42,0.04)] border border-slate-200/50 p-8 sm:p-10">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold rounded-xl flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <Form onSubmit={handleLogin}>
              <FormField
                label="Nome de Utilizador"
                name="username"
                placeholder="ex: admin"
                value={username}
                onChange={setUsername}
                required
                disabled={isLoading}
              />
              <FormField
                label="Senha de Acesso"
                name="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={setPassword}
                required
                disabled={isLoading}
              />
              
              <div className="flex items-center justify-between mt-1 mb-6">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" className="rounded border-slate-300 text-amber-500 focus:ring-amber-500/20 w-4 h-4" />
                  <span className="text-xs font-medium text-slate-500">Lembrar-me</span>
                </label>
                <a href="#" className="text-xs font-semibold text-amber-600 hover:text-amber-500 transition-colors">Esqueceu-se da senha?</a>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full mt-2"
              >
                Entrar na Plataforma
              </Button>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
