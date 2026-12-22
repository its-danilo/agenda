import { useState } from 'react';
import { exigirSupabase } from '../lib/supabase';

const CAMPO =
  'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none transition focus:border-emerald-500';

/** Aberta pelo link de "Esqueci a senha": a sessão do link já está ativa. */
export function NovaSenha({ email, onConcluir }: { email?: string; onConcluir: () => void }) {
  const [senha, setSenha] = useState('');
  const [confirma, setConfirma] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < 8) return setErro('Use pelo menos 8 caracteres.');
    if (senha !== confirma) return setErro('As duas senhas não são iguais.');

    setOcupado(true);
    try {
      const { error } = await exigirSupabase().auth.updateUser({ password: senha });
      if (error) throw error;
      onConcluir();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const m = msg.toLowerCase();
      if (m.includes('should be different')) setErro('A senha nova precisa ser diferente da atual.');
      else if (m.includes('session')) setErro('O link expirou. Volte ao login e peça outro.');
      else setErro(msg);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={salvar}
        className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-black/40"
      >
        <h1 className="text-center text-xl font-semibold text-slate-100">Nova senha</h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-400">
          {email ? `Para a conta ${email}` : 'Escolha a nova senha da sua conta'}
        </p>
        <input type="hidden" name="username" autoComplete="username" value={email ?? ''} readOnly />

        <label className="mb-3 block">
          <span className="mb-1 block text-sm text-slate-400">Nova senha</span>
          <input
            type="password"
            required
            minLength={8}
            autoFocus
            autoComplete="new-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className={CAMPO}
          />
        </label>
        <label className="mb-4 block">
          <span className="mb-1 block text-sm text-slate-400">Repita a nova senha</span>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirma}
            onChange={(e) => setConfirma(e.target.value)}
            className={CAMPO}
          />
        </label>

        {erro && (
          <p className="mb-4 rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">{erro}</p>
        )}

        <button
          type="submit"
          disabled={ocupado}
          className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50"
        >
          {ocupado ? 'Aguarde...' : 'Salvar e entrar'}
        </button>
      </form>
    </div>
  );
}
