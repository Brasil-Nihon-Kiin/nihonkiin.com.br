# Auditorias

## 2026-12-06 — `master..users-and-league` (22 commits)

**Segurança**
- Toda server action que muda dados checa o papel no servidor: liga/partidas (`getCurrentModerator`), artigos/eventos (`getContentEditor`, só admin), perfil/comentários/votos (usuário logado). As públicas por desenho: `incrementArticleViews`, pedido e uso de redefinição de senha.
- `check_username` exige login (evita enumerar nomes). Upload de imagem: só admin, tipo verificado pelos bytes (PNG/JPEG/GIF/WebP), 4 MB, SVG recusado. Markdown sem HTML cru; imagens só de `/api/images/` ou https.
- **Corrigido:** `next` 16.2.9 → 16.5.0 e `next-auth` beta.31 → beta.32 (avisos críticos/altos em dependências de produção).
- `/liga`, `/partida/*` e `/classificacao` retornam 404 para quem não é admin.

**Correção**
- `/sobre`: a foto histórica tinha nome com acento e o otimizador de imagens devolvia 400. Renomeada.
- Os dois erros de console do dev server (script do ThemeProvider + hidratação) não se reproduziram num servidor limpo, em 9 páginas, 2 idiomas e 2 temas.

**Testes**
- 87 testes em `src/utils/`. Sem testes automatizados para server actions e rotas de API (verificadas à mão no navegador).

**Dependências**
- `npm audit fix` aplicado ao que era seguro. Restam apenas pacotes de ferramentas/dev (ver `npm audit`).

**Adiado**
- Sem limite de requisições em comentários, votos, upload e verificação de nome de usuário.
- Comentários não podem ser apagados (nem por moderadores).
- Imagens apagadas de artigos continuam no banco (sem coleta de órfãs).
- O contador de visualizações conta toda visita após 5 s, sem deduplicar.
