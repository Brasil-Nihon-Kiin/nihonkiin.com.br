# Auditorias

## 2026-12-06 — `feb4a69..HEAD` (36 commits, segunda auditoria)

Atrasada: devia ter sido feita aos 20 commits e só rodou aos 36.

**Segurança**
- Autorização conferida de novo em todas as server actions e rotas de API: toda ação que muda dados checa o papel no servidor (moderador, admin ou usuário logado). Públicas por desenho: redefinição de senha, cadastro, sugestões (honeypot), cotação de frete, leitura de imagens e comentários.
- Novas desde a última auditoria e conferidas: `save_product` (só admin), `/api/avatar` (usuário logado, só mexe na própria foto), `set_player` (admin), `update_league` (moderador). `/liga` e `/classificacao` agora são públicas; as ferramentas de edição continuam atrás de papel.
- **Corrigido:** o redimensionamento de avatar aceitava imagens de até 268 megapixels (um PNG pequeno em disco pode ocupar gigabytes ao decodificar, e o laço faz até 16 reencodes). Agora o limite é 40 MP (teste novo).
- **Corrigido:** o formulário de produto aceitava links https de qualquer site, mas o `next/image` recusa hosts não configurados e a página do produto quebraria. Agora só aceita imagens do próprio site (`/api/images/...`), enviadas pelo formulário (teste atualizado).
- Produção estava sem `AUTH_SECRET` (erro de configuração em login/conta). Corrigido na Vercel: `AUTH_SECRET`, `NEXT_PUBLIC_BASE_URL` e `RESEND_API_KEY` no ambiente Production.
- **Risco aberto:** a conta de teste `test@user.com` (admin, senha conhecida) existe no banco compartilhado, agora com o site em produção. Deve ser apagada.

**Correção**
- Diff revisto (perfil com contas de jogo, estado/cidade, flag de jogador, sugestões, avatares e miniaturas, tabelas, loja, navegação). Nada de novo quebrado além dos itens acima.
- O callback de sessão agora consulta o banco para trazer a foto do usuário; custa uma query a mais por leitura de sessão (aceitável hoje).

**Testes**
- 147 testes (eram 87). Novos: `avatar`, `product`, `sgf`, `suggestion`, `leagueText`, `profileForm`. Continuam sem testes automatizados as server actions e rotas de API (verificadas à mão no navegador, inclusive em produção).

**Dependências**
- `npm audit --omit=dev`: 5 avisos, todos nas ferramentas de desenvolvimento do `vendor/goban-web*` (vitest, vite, esbuild); não vão para o site. Nenhuma dependência de produção sem uso. Adicionados `sharp` (avatares) e, como dev, `playwright-core` (script do OG).

**Limpeza**
- `get_suggestions` ficou sem uso depois que a página `/sugestoes` foi removida (as sugestões continuam sendo gravadas, mas ninguém as lê no app). Mantida até decidir onde mostrá-las.

**Adiado**
- Sem limite de requisições (comentários, votos, upload, avatar, sugestões, cadastro).
- Comentários não podem ser apagados; imagens órfãs (artigos, produtos, avatares de contas) não são coletadas; contador de visualizações sem deduplicação.
- Ambiente Preview da Vercel sem variáveis; credenciais da loja (Mercado Pago, Melhor Envio) ainda não estão em produção; `EMAIL_FROM` sem domínio verificado no Resend.
- Produtos só podem ser criados, não editados nem apagados; `/placeholder.png` não existe (produto sem imagem mostra imagem quebrada).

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
