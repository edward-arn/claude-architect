// Public exam-taker accounts, read on 2026-12-03.
export const tips = {
  note: 'Resumo, com palavras próprias, de relatos de pessoas que **afirmam** ter feito a prova. Não é possível confirmar isso, e três das quatro fontes vendem ou divulgam material de estudo. Não é orientação oficial.',
  items: [
    { title: 'Priorize arquitetura agêntica', text: 'É o domínio de maior peso: dê a ele a maior fatia do seu tempo.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Construa, não só leia', text: 'Faça projetos pequenos: um agente com ferramentas, um `CLAUDE.md` configurado, um servidor MCP, uma extração com esquema.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Comece pelo guia oficial e pela documentação', text: 'Eles definem o que cai e o que fica de fora.', sources: ['BuildingAI', 'Udacity', 'dev.to'] },
    { title: 'Prefira solução estrutural a ajuste de prompt', text: 'Quando há risco, procure a opção com esquema, validação, fronteira de ferramenta, hook ou aprovação humana.', sources: ['Udacity', 'dev.to', 'BuildingAI'] },
    { title: 'Domine descrições de ferramentas e erros', text: 'Descrições claras, erros estruturados que dizem se vale repetir e identificadores explícitos.', sources: ['BuildingAI', 'CCAF Training', 'dev.to'] },
    { title: 'Entenda gestão de contexto', text: 'Subagentes devolvem resumos curtos, não transcrições; sessões longas precisam de resumo.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Conheça bem a configuração do Claude Code', text: '`CLAUDE.md`, plan mode, skills e comandos, e execução sem interação em CI/CD.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
    { title: 'Escolha a mais confiável, não a que "funciona"', text: 'Várias alternativas costumam ser plausíveis. Estude por que as outras falham.', sources: ['Udacity', 'CCAF Training', 'dev.to'] },
    { title: 'Cuide do tempo de leitura', text: 'Leia primeiro a pergunta e depois volte ao cenário procurando as restrições.', sources: ['CCAF Training', 'dev.to'] },
    { title: 'Use simulados para achar lacunas', text: 'Faça-os cronometrados na reta final e revise os domínios fracos; não decore questões.', sources: ['BuildingAI', 'CCAF Training', 'Udacity', 'dev.to'] },
  ],
  links: [
    ['BuildingAI', 'https://www.buildingai.in/blog/claude-certified-architect-foundations-prep'],
    ['CCAF Training', 'https://ccaftraining.com/blog-how-i-passed-the-claude-certified-architect-foundations-exam-ccar-f-st.html'],
    ['Udacity', 'https://www.udacity.com/blog/the-claude-certified-architect-exam-explained-by-someone-who-passed-it/'],
    ['dev.to', 'https://dev.to/suraj_khaitan_f893c243958/i-passed-the-claude-certified-architect-foundations-cca-f-exam-my-journey-lessons-and-98j'],
  ] as [string, string][],
};
