# ChamaTech

## Edge Function `keep-alive`

A função executa uma consulta leve em `public.chamados` para manter o projeto Supabase Free ativo. Ela aceita somente `POST` e exige o segredo no header `x-keep-alive-secret`.

### Instalar o Supabase CLI

Este projeto usa pnpm. Instale o CLI como dependência de desenvolvimento:

```sh
pnpm add -D supabase --allow-build=supabase
pnpm exec supabase --version
```

### Login, vínculo e deploy

No diretório do projeto, rode:

```sh
pnpm exec supabase login
pnpm exec supabase link --project-ref hqcperczmiviqtdcptms
pnpm exec supabase functions new keep-alive
pnpm exec supabase secrets set KEEP_ALIVE_SECRET=SEU_SEGREDO_FORTE
pnpm exec supabase functions deploy keep-alive
```

No terminal interativo, `supabase login` abre o fluxo de login. Em um terminal não interativo, use `pnpm exec supabase login --token SEU_SUPABASE_ACCESS_TOKEN` com um Personal Access Token criado no dashboard do Supabase.

Troque `SEU_SEGREDO_FORTE` por uma sequência longa e aleatória. A função usa as variáveis nativas `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` disponibilizadas no ambiente Edge Functions do Supabase; não configure nem exponha a service role key no repositório.

Se `supabase functions new keep-alive` informar que a função já existe, siga para os comandos de segredo e deploy: o código está em `supabase/functions/keep-alive/index.ts`.

### Configurar o GitHub Actions

No GitHub, abra **Settings → Secrets and variables → Actions → New repository secret** e crie o segredo `KEEP_ALIVE_SECRET` com exatamente o mesmo valor definido no Supabase. O workflow [keep-alive.yml](.github/workflows/keep-alive.yml) faz um `POST` todos os dias às 12:00 UTC. Também é possível executá-lo manualmente pela aba **Actions**.

Para configurar CI/CD, crie também o secret `SUPABASE_ACCESS_TOKEN` com um Personal Access Token que tenha acesso de deploy ao projeto. O workflow [deploy-supabase.yml](.github/workflows/deploy-supabase.yml) verifica os tipos da Edge Function em pushes e pull requests para `main`; após um push válido na `main`, publica `keep-alive` automaticamente. Também pode ser executado manualmente pela aba **Actions**. O project ref já está configurado no workflow.

### Testar com curl

Substitua `SEU_SEGREDO_FORTE` pelo valor configurado no Supabase:

```sh
curl --request POST \
  --header 'x-keep-alive-secret: SEU_SEGREDO_FORTE' \
  'https://hqcperczmiviqtdcptms.supabase.co/functions/v1/keep-alive'
```

Em sucesso, a resposta é `{"ok":true}`. Segredo ausente ou incorreto retorna `401`; erros de consulta ou configuração retornam `500`.
