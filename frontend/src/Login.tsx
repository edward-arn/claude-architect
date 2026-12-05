import React, { useEffect, useState } from 'react';
import { User, remember, request } from './api';
import { t } from './i18n';

const COLORS = ['#c6613f', '#4d7a8c', '#7a6a9b', '#6b8043', '#b08a2e', '#a34a6b'];

/** Pick a registered name or type a new one. `back` is offered when someone is already signed in. */
export default function Login({ enter, back }: { enter: (user: User) => void; back?: () => void }) {
  const [users, setUsers] = useState<User[] | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  // The list is a shortcut: if it cannot be loaded, typing the name still works.
  useEffect(() => { request('users').then(setUsers).catch(() => setUsers([])); }, []);
  async function signIn(name: string) {
    if (!name.trim() || busy) return;
    setBusy(true); setFailed('');
    try {
      const found = await request('session', { name });
      const user = { id: found.id, name: found.name };
      remember(user);
      enter(user);
    } catch (error: any) { setFailed(t('Não foi possível entrar: ', 'Could not sign in: ') + error.message); setBusy(false); }
  }
  const submit = (event: React.FormEvent) => { event.preventDefault(); signIn(name); };
  return <form className="login" onSubmit={submit}>
    <h1>{t('Quem vai estudar?', 'Who is studying?')}</h1>
    {!users ? <p>{t('Carregando nomes…', 'Loading names…')}</p>
      : users.length > 0 && <div className="profiles" role="group" aria-label={t('Usuários cadastrados', 'Registered users')}>{users.map(u =>
        // The colour follows the id, so each person keeps theirs when others are added.
        <button type="button" className="profile" key={u.id} disabled={busy} onClick={() => signIn(u.name)}>
          <i aria-hidden="true" style={{ background: COLORS[(u.id - 1) % COLORS.length] }}>{Array.from(u.name)[0].toLocaleUpperCase('pt-BR')}</i><span>{u.name}</span>
        </button>)}</div>}
    <div className="card new-student">
    <label className="field">{t('Novo estudante', 'New student')}<input value={name} onChange={e => setName(e.target.value)} maxLength={40} autoComplete="off" autoCapitalize="words" placeholder={t('Digite o nome', 'Type the name')} /></label>
    {failed && <p className="warning" role="alert">{failed}</p>}
    <div className="question-actions">{back && <button type="button" onClick={back}>{t('Voltar sem trocar', 'Back without switching')}</button>}<button className="primary enter" disabled={!name.trim() || busy}>{t('Entrar →', 'Enter →')}</button></div>
    </div>
  </form>;
}
