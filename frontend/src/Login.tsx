import React, { useState } from 'react';
import { User, remember, request } from './api';
import { t } from './i18n';

export default function Login({ enter }: { enter: (user: User) => void }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true); setFailed('');
    try {
      const found = await request('session', { name });
      const user = { id: found.id, name: found.name };
      remember(user);
      enter(user);
    } catch (error: any) { setFailed(t('Não foi possível entrar: ', 'Could not sign in: ') + error.message); setBusy(false); }
  }
  return <form className="card login" onSubmit={submit}>
    <h1>{t('Quem vai estudar?', 'Who is studying?')}</h1>
    <p>{t('Digite seu nome. Se ele ainda não existir, é criado agora. Não há senha: quem digitar o mesmo nome vê o mesmo progresso.', 'Type your name. If it does not exist yet, it is created now. There is no password: anyone typing the same name sees the same progress.')}</p>
    <label className="field">{t('Nome', 'Name')}<input value={name} onChange={e => setName(e.target.value)} maxLength={40} autoFocus autoComplete="username" autoCapitalize="words" /></label>
    {failed && <p className="warning" role="alert">{failed}</p>}
    <div className="question-actions"><button className="primary" disabled={!name.trim() || busy}>{t('Entrar →', 'Enter →')}</button></div>
  </form>;
}
