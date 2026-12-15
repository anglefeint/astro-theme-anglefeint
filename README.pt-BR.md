[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/pt-br/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">Tema Astro de publicação pessoal com atmosferas cinematográficas para leitores humanos e agentes de IA.</p>

Gera `llms.txt`, índices multilíngues, coletâneas integrais e Markdown de publicações para leitura e citação por agentes de IA, com suporte a GEO (otimização para mecanismos generativos).

**ARD** publica um guia (`SKILL.md`) para cada módulo disponível. Em navegadores compatíveis, **WebMCP** permite pesquisar no site, listar Fragments e explorar o DL Data.

<p align="center">
  <a href="https://demo.anglefeint.com/">Demo online</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repositório</a>
</p>

<p align="center">
  <a href="#ai-assistant">Assistente de IA</a> · <a href="#installation">Instalação</a> · <a href="#setup">Configuração</a> · <a href="#writing">Escrever</a> · <a href="#upgrade">Atualização</a> · <a href="#deployment">Compilação e implantação</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[índice de tutoriais](https://demo.anglefeint.com/pt-br/blog/start-here/) · [referência de configuração](https://demo.anglefeint.com/pt-br/blog/config-reference/)

<a id="ai-assistant"></a>

## Colabore com um assistente de IA

Antes de editar o blog, peça ao assistente de IA que leia o [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) do novo projeto.

<a id="installation"></a>

## 1. Instale e inicie

Requer **Node.js 22.12.0 ou superior**. O template usa **Astro 7.4.7+**. Execute na pasta onde deseja guardar o blog:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Escolha **Yes** para instalar as dependências e abra o endereço exibido no terminal. Se pulou a instalação, execute `npm install` antes de iniciar o servidor. O modelo já inclui instruções para a IA, por isso usamos `--no-ai` para pular as instruções genéricas.

<a id="setup"></a>

## 2. Primeira configuração: suas informações

Edite o objeto `site` em `src/settings/site.ts`, mantendo os demais campos e importações. Em projetos antigos com um único arquivo, edite `src/site.config.ts`. Os projetos novos ativam os dois recursos de IA. Nos anteriores, adicione as opções do exemplo conforme necessário.

```ts
export const site = {
  title: 'Meu blog',
  author: 'Seu nome',
  description: 'Projetos, leituras e vida cotidiana.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` é o endereço público de produção, não a URL dev local. `PUBLIC_SITE_URL` da hospedagem tem prioridade; confira essa variável se o domínio antigo continuar após alterar a configuração.

Os nove idiomas vêm ativados, com inglês como padrão. Escolha os idiomas em `src/settings/locales/` e configure os recursos em `src/settings/theme.ts`.

[Instalação e configuração inicial](https://demo.anglefeint.com/pt-br/blog/starter-guide-1-configure-your-site/) · [Idiomas e endereço inicial](https://demo.anglefeint.com/pt-br/blog/starter-guide-languages/) · [Site e interface pública](https://demo.anglefeint.com/pt-br/blog/config-site-chrome/) · [Página inicial](https://demo.anglefeint.com/pt-br/blog/config-home/)

<a id="writing"></a>

## 3. Escreva sua primeira publicação

```bash
npm run new-post -- my-first-post --locales pt-br
```

Edite `src/content/blog/pt-br/my-first-post.md` e abra `/pt-br/blog/my-first-post/`. Para português e inglês, use `--locales pt-br,en`. Por padrão, o comando cria um arquivo por idioma ativo, sem traduzir o texto.

```md
---
title: 'Meu primeiro artigo'
description: 'Reflexões sobre começar este blog.'
pubDate: '2026-11-13'
---

Comece a escrever aqui.
```

**Não há ocultação automática de rascunhos ou datas futuras.** Os esqueletos de todos os idiomas também são públicos na compilação. Termine o conteúdo desejado antes de publicar e retire arquivos ainda privados da coleção. `draft: true` e `search: false` não tornam uma publicação privada.

[Primeira publicação](https://demo.anglefeint.com/pt-br/blog/starter-guide-2-languages-and-routing/) · [Imagens](https://demo.anglefeint.com/pt-br/blog/starter-guide-images/) · [Detalhes e frontmatter](https://demo.anglefeint.com/pt-br/blog/config-article/)

## 4. Publique um fragment

Fragments vem desativado. Defina `fragments.enabled` como `true` em `src/settings/theme.ts` e crie uma publicação.

```bash
npm run new-fragment -- --locales pt-br
```

Edite o arquivo em `src/content/fragments/pt-br/` e mantenha o ID de oito caracteres. Cada execução cria uma nova publicação.

[Publique um fragment](https://demo.anglefeint.com/pt-br/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/pt-br/blog/config-fragments/)

## 5. Crie páginas personalizadas

```bash
npm run new-page -- projects
```

Gera `src/pages/[lang]/projects.astro` com tema `base`. Edite o conteúdo e abra `/<locale>/projects/`, como `/en/projects/`. Um arquivo gera páginas para todos os idiomas ativos, sem traduzir conteúdo nem acrescentar navegação automaticamente.

Para escolher estilo, use `--theme`: `base`, `matrix`, `cyber`, `hacker` ou `ai`. Por exemplo, `npm run new-page -- portfolio --theme cyber` cria outra página Cyberpunk.

[Personalização de páginas](https://demo.anglefeint.com/pt-br/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. Imagens e prévia de compartilhamento

Use imagens Markdown comuns no corpo. Coloque `photo.jpg` ao lado da publicação e escreva `![Descrição da imagem](./photo.jpg)`. Configure a capa com `heroImage: ./cover.jpg` no frontmatter, preparando o arquivo. URLs de public não incluem o prefixo public.

Salve as imagens originais no Git. O servidor de desenvolvimento e a compilação geram vários tamanhos para capas e imagens locais compatíveis de Fragments.

O tema cria um JPEG de 1200×630 separado para arquivos locais de `ogImage` e `site.ogImage`. Preserva o original e os links HTTPS.

[tutorial de imagens](https://demo.anglefeint.com/pt-br/blog/starter-guide-images/)

<a id="reference"></a>

## Configure recursos quando precisar

| Objetivo                                              | Dicionário                                                                                                                                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Página inicial, identidade, navegação, redes e rodapé | [Página inicial](https://demo.anglefeint.com/pt-br/blog/config-home/), [Site e interface pública](https://demo.anglefeint.com/pt-br/blog/config-site-chrome/)                                         |
| Quantidade, tags e paginação                          | [Blog List e tags](https://demo.anglefeint.com/pt-br/blog/config-blog-list/)                                                                                                                          |
| Sumário, matemática, OUTPUT ou inclusão na busca      | [Publicações](https://demo.anglefeint.com/pt-br/blog/config-article/), [Busca e descoberta](https://demo.anglefeint.com/pt-br/blog/config-search/)                                                    |
| About, terminal ou Decoder                            | [About](https://demo.anglefeint.com/pt-br/blog/config-about/), [Terminal](https://demo.anglefeint.com/pt-br/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/pt-br/blog/config-decoder/) |
| Ativar música ou comentários                          | [Música](https://demo.anglefeint.com/pt-br/blog/config-music/), [Giscus e discussões compartilhadas](https://demo.anglefeint.com/pt-br/blog/config-comments/)                                         |
| Idiomas, estatísticas ou complemento público          | [Idiomas e fallback](https://demo.anglefeint.com/pt-br/blog/config-languages/), [GA4 e complementos IA](https://demo.anglefeint.com/pt-br/blog/config-analytics-ai/)                                  |

### DL Data

O novo modelo inclui quatro temas editáveis com 45 registros. As atualizações preservam os dados existentes. Cada JSON em `src/settings/dl-data/` reúne registros, visualizações e traduções de um tema. Importe os arquivos em `src/settings/dl-data.ts` e ordene-os em `topics`. Sem tradução, aparece o original.

Após atualizar para uma versão com suporte a temas JSON, você pode conferir e importar os exemplos. Arquivos existentes são ignorados. Reinicie o servidor de desenvolvimento.

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. Atualize um blog existente

Salve alterações, por exemplo em commit Git. Pare dev e preview. Na raiz original, confira compatibilidade e depois atualize:

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

O atualizador 0.47.0 aceita projetos independentes de esquema 1 com npm, pnpm, Yarn 1, Yarn 4 (`node_modules`) ou Bun (`bun.lock`, com Node.js). Use somente o arquivo de bloqueio correspondente. `--check` apenas verifica. Após uma interrupção, salve as alterações e revise a recuperação antes de confirmar.

`npx @anglefeint/astro-theme@latest upgrade --recover`

O atualizador muda a dependência do tema e executa doctor, preservando publicações, configuração pessoal, música, imagens e páginas próprias. Guarda os dois arquivos de dependências em `.anglefeint/backups/`; não é backup integral. Em falha de instalação/verificação, restaura esses arquivos e tenta reinstalar dependências antigas. Não publique `dist/` remanescente após falha.

Estruturas copiadas anteriores a 0.27 exigem criar outro starter, preservar o projeto antigo e migrar conteúdo/recursos pessoais. Não suportam atualização direta no mesmo lugar. Não copie rotas padrão ou implementações de adaptadores antigos.

[Atualizar projeto existente](https://demo.anglefeint.com/pt-br/blog/starter-guide-1-configure-your-site/) · [Guia de atualização](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [Versões](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Valide, visualize e publique pela primeira vez

Execute `npm run doctor` para verificar e compilar o site. Confira a busca, o ARD e o WebMCP na prévia local se estiverem ativados.

```bash
npm run doctor
npm run preview
```

Na primeira implantação estática:

1. Defina `site.url` ou `PUBLIC_SITE_URL` para a URL oficial. Versione conteúdo-fonte, imagens originais e derivados.
2. Configure `npm run build` como comando e `dist` como pasta publicada. Em envio manual, publique **todo o conteúdo de dist** de uma compilação bem-sucedida.
3. Inclua `_astro/`, `_agents/`, `.well-known/`, `pagefind/`, `_social/` e textos públicos gerados, não só HTML.
4. Use a raiz do domínio e roteamento por index de diretórios. Subcaminhos arbitrários ainda exigem adaptação; definir base do Astro não garante suporte integral.
5. Vincule domínio e HTTPS na hospedagem e confira página inicial, publicações, idiomas, imagens e busca.

[Publique o blog em seu domínio](https://demo.anglefeint.com/pt-br/blog/starter-guide-deployment/)

## Licença

Este tema usa a [MIT License](LICENSE).

## Estilos do tema

Anglefeint é um tema Astro criado para blogs pessoais. Cada página tem sua própria atmosfera:

| Página        | Estilo               |
| ------------- | -------------------- |
| Início        | Matrix               |
| Lista do blog | Cyberpunk            |
| Artigo        | AI                   |
| About         | Hacker               |
| Decoder Lab   | Cypherpunk           |
| Fragments     | StarCraft: Brood War |

Se você também gosta desses estilos, experimente o Anglefeint no seu blog. Mesmo que essas atmosferas sejam novas para você, venha experimentar. Você vai gostar.

## Prévias

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Prévia de compartilhamento

![Imagem social padrão Anglefeint](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Capturas de páginas</summary>

| Página inicial                                                 | Lista do blog                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · Modo lista                                                          |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

| Publicação                                                               |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| Paginação do blog                                                                   | Publicações relacionadas                                                                |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| ![Paginação do blog](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![Publicações relacionadas](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · Recursos cypherpunk                                                    |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
