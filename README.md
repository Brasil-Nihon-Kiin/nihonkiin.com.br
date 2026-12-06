# Brasil Nihon Kiin

> Acesse o site aqui: [nihonkiin.com.br][site]

O site e a loja online da Brasil Nihon Kiin, a casa do Go brasileiro.

[site]: http://www.nihonkiin.com.br/

---

**Índice**

1. [O Time](#1-o-time)
2. [Tecnologias](#2-tecnologias)
3. [Aos Desenvolvedores e Contribuidores](#3-aos-desenvolvedores-e-contribuidores)
   1. [Princípios de Design](#31-princípios-de-design)
   2. [Diretivas ao Backend](#32-diretivas-ao-backend)
   3. [Configurando o Ambiente de Desenvolvimento](#33-configurando-o-ambiente-de-desenvolvimento)
   4. [Banco de Dados e Migrações](#34-banco-de-dados-e-migrações)
   5. [Usuários, Papéis e a Liga](#35-usuários-papéis-e-a-liga)
   6. [Sobre Testes](#36-sobre-testes)
   7. [Commits, Pushes e Auditorias](#37-commits-pushes-e-auditorias)

---

## 1. O Time

| Nome                        | Perfil                   | Funções                     |
| --------------------------- | ------------------------ | --------------------------- |
| Philippe Fanaro             | [psygo][psygo]           | Desenvolvedor-Chefe, Editor |
| Laércio Pereira             | [laercioskt][laercioskt] | Desenvolvedor, Editor       |
| Felipe Herman van Riemsdijk | [sagemerlin][sagemerlin] | Editor-Chefe                |

[psygo]: https://github.com/psygo
[laercioskt]: https://github.com/laercioskt
[sagemerlin]: https://github.com/sagemerlin

## 2. Tecnologias

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Drizzle ORM + Postgres (Neon / Vercel Postgres)
- Autenticação: Auth.js (e-mail e senha)
- Pagamentos: Mercado Pago (Pix, boleto e cartão de crédito)
- Frete: Melhor Envio (cotações e etiquetas, Correios e transportadoras privadas)
- Calendário: FullCalendar, com eventos ligados a artigos relacionados
- Testes: Vitest

## 3. Aos Desenvolvedores e Contribuidores

Este projeto possui código aberto, ou seja, qualquer um pode examinar como as coisas funcionam e, ainda, propor mudanças e melhorias.

- [Cite mudanças verbalmente][issues]
- [Proponha mudanças com seu próprio código][prs]

[issues]: https://github.com/Brasil-Nihon-Kiin/nihonkiin.com.br/issues
[prs]: https://github.com/Brasil-Nihon-Kiin/nihonkiin.com.br/pulls

### 3.1. Princípios de Design

O princípio-mor deste projeto é a _simplicidade_. Somente o que é simples e efetivo será implementado, tanto no frontend quanto no backend. Bibliotecas e frameworks só entram quando resolvem um problema real, pois, em geral, são complicações desnecessárias.

Outro princípio tão importante quanto o anterior é _construir algo que dure_. Depois de experienciar, com as redes sociais, a dor de ter fontes constantes de informação que são irrelevantes ou efêmeras, ficou claro que ninguém quer algo que muda constantemente e só nos consome tempo, o único recurso finito não recuperável que temos. O núcleo deste site deve ser, portanto, sólido e duradouro.

### 3.2. Diretivas ao Backend

O site deixou de ser somente HTML estático: a loja e a liga exigem contas, pagamentos e um banco de dados. Ainda assim, a regra continua a mesma: o custo de manutenção cresce rápido a cada peça personalizada que acrescentamos. Por isso:

- Preferimos serviços gerenciados (Vercel, Neon, Mercado Pago, Melhor Envio) a servidores nossos.
- Não reinventamos a roda. Para algo como um fórum, é melhor terceirizar para lugares já sedimentados nesses nichos, como o grupo do [Go Brasil][go_brasil_fb] no Facebook ou os [fóruns da OGS][ogs_forums].

[go_brasil_fb]: https://www.facebook.com/groups/gobrasil
[ogs_forums]: https://forums.online-go.com/

### 3.3. Configurando o Ambiente de Desenvolvimento

Utilizamos TypeScript para ter mais checagem de tipos, o que, em geral, leva a menos bugs. Recomenda-se o [VS Code][vscode] e o [Prettier][prettier] para padronizar o ambiente e o estilo do código.

1. Instale o [Node.js][node.js] e, então, as dependências com `npm install`.
2. Copie `.env.example` para `.env` e preencha as variáveis (banco de dados, `AUTH_SECRET`, Mercado Pago, Melhor Envio e o CEP de origem da loja).
3. Aplique as migrações no banco: `npm run db:migrate` (veja a seção [3.4](#34-banco-de-dados-e-migrações)).
4. Rode o servidor de desenvolvimento: `npm run dev` e abra <http://localhost:3000>.

Outros comandos:

| Comando             | O que faz                                      |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento                    |
| `npm run build`     | Build de produção                              |
| `npm test`          | Roda os testes uma vez                         |
| `npm run test:watch`| Roda os testes e re-roda ao salvar             |
| `npm run lint`      | ESLint                                         |
| `npm run db:seed`   | Popula produtos, artigos e eventos de exemplo  |

[vscode]: https://code.visualstudio.com/
[prettier]: https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode
[node.js]: https://nodejs.org/en/

### 3.4. Banco de Dados e Migrações

O esquema fica em `src/server/db/schema.ts` e as migrações em `drizzle/`. **Nunca** altere o banco com `drizzle-kit push`: toda mudança passa por uma migração versionada.

```bash
npm run db:generate -- --name descricao_curta   # gera a migração a partir do schema
npm run db:migrate                              # aplica as migrações pendentes
```

- A migração `baseline_store` descreve o esquema da loja, que já existia no banco antes das migrações. Em um banco novo ela é aplicada normalmente; no banco atual ela já está registrada como aplicada.
- Revise o SQL gerado antes de aplicá-lo.

### 3.5. Usuários, Papéis e a Liga

Quem se cadastra é um **usuário**. Um jogador será, no futuro, um tipo específico de usuário. Os papéis são:

| Papel       | Pode                                                                              |
| ----------- | --------------------------------------------------------------------------------- |
| Usuário     | Ver a liga, editar o próprio perfil (`/conta`), comprar na loja                   |
| Moderador   | Tudo acima, mais criar ligas e divisões, escalar usuários e registrar partidas    |
| Admin       | Tudo acima, mais gerenciar os papéis dos outros                                   |

Para dar ou tirar papéis (o usuário já precisa ter se cadastrado):

```bash
npm run db:roles -- alguem@exemplo.com admin moderator
npm run db:roles -- alguem@exemplo.com moderator --remove
```

Páginas:

- `/liga`: a tabela da liga, pública. Cada divisão é uma matriz de resultados (V/D), com o rating e os pontos de cada usuário.
- `/partida/[id]`: os detalhes de uma partida.
- `/usuarios/[id]`: o perfil público de um usuário.
- `/conta`: perfil (apelido na OGS, país, link e descrição) e pedidos.

### 3.6. Sobre Testes

Seguimos TDD (_Test-Driven Development_): primeiro escrevemos o teste que falha, depois o código mínimo para passar. Para isso, a lógica de negócio (classificações, resultados, validação de formulários) vive em funções puras em `src/utils/`, testáveis sem banco de dados nem React.

Testes de UI tendem a ter um custo-benefício bem menor, pois o design é mais volátil do que a lógica de negócio. Assim, a interface só ganha testes à medida que se estabiliza; a lógica da qual ela depende, sempre.

### 3.7. Commits, Pushes e Auditorias

As regras completas estão em [`CLAUDE.md`](CLAUDE.md). Em resumo:

- Trabalhamos em branches, nunca direto na `master`.
- Commits pequenos e lógicos, com testes e código juntos.
- A cada 20 commits, uma auditoria (segurança, correção, testes, dependências e limpeza), registrada em `AUDITS.md`.
