import React, { useEffect, useState } from 'react';
import { User, remember, request } from './api';
import { t } from './i18n';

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
  return <form className="card login" onSubmit={submit}>
    <h1>{t('Quem vai estudar?', 'Who is studying?')}</h1>
    <p>{t('Escolha seu nome para continuar de onde parou, ou crie um novo. Não há senha: quem escolher o mesmo nome vê o mesmo progresso.', 'Pick your name to continue where you left off, or create a new one. There is no password: anyone picking the same name sees the same progress.')}</p>
    {!users ? <p>{t('Carregando nomes…', 'Loading names…')}</p>
      : users.length > 0 && <div className="user-list" role="group" aria-label={t('Usuários cadastrados', 'Registered users')}>{users.map(u => <button type="button" key={u.id} disabled={busy} onClick={() => signIn(u.name)}>{u.name}</button>)}</div>}
    <label className="field">{t('Novo nome', 'New name')}<input value={name} onChange={e => setName(e.target.value)} maxLength={40} autoComplete="off" autoCapitalize="words" /></label>
    {failed && <p className="warning" role="alert">{failed}</p>}
    <div className="question-actions"><button className="primary" disabled={!name.trim() || busy}>{t('Entrar →', 'Enter →')}</button>{back && <button type="button" onClick={back}>{t('Voltar sem trocar', 'Back without switching')}</button>}</div>
  </form>;
}
