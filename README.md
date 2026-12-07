# InstaFlash

Funil de venda de seguidores em vinext (API do Next.js sobre Vite), rodando em Cloudflare Workers com D1.

Produção: https://instaflashx.zoldyckindustries.workers.dev (admin em `/admin`)

## Comandos

```sh
npm run dev       # local (secrets em .dev.vars)
npm run deploy    # build + publicação
```

Só os secrets declarados em `cloudflare.config.ts` são carregados no `npm run dev`. Para testar outro localmente, declare-o lá com `bindings.secret()`; ele passa a ser obrigatório no deploy.

## Antes de vender

1. **`lib/plans.ts`**: trocar preços (são provisórios) e todos os `PLACEHOLDER_*`. É o único lugar com links; site, servidor e webhook leem dele. Enquanto houver placeholder, o botão de checkout fica bloqueado.
   - `planCode` deve ser igual ao `plan.code` que a PerfectPay envia no webhook. Se for diferente do final do link, escreva `{ link: "...", planCode: "..." }`.
2. **Secrets** (tabela abaixo).
3. **Domínio**: verificar na Resend, conferir os emails em `lib/brand.ts` e atualizar `SITE_URL` em `cloudflare.config.ts`. O endereço `support@` precisa receber emails (por exemplo, com Cloudflare Email Routing), pois é para lá que vão as respostas dos clientes e, por padrão, os alertas.
4. **PerfectPay**:
   - Webhook (Ferramentas > Webhook - Vendas): `https://SEU_DOMINIO/api/webhook/centerpag`, formato PerfectPay, só vendas aprovadas. Copie o "Public token" dessa tela para o secret `CENTERPAG_WEBHOOK_TOKEN`. Ele não autentica o envio; a validação por `X-Webhook-Signature` (Signing secret) ainda não foi implementada.
   - Produtos: `PPPBFQIR` (seguidores mistos) e `PPPBFQJ1` (seguidores nichados), 8 planos cada, de 2k a 400k.
   - Redirecionamento após a compra: `https://SEU_DOMINIO/up1`.
   - Criar os cupons `25TODAY` (25%) e `INSTAFLOW50` (50%).

## Secrets

Adicionar em: painel da Cloudflare → Workers & Pages → `instaflashx` → Settings → Variables and Secrets (tipo **Secret**).

| Nome | Para quê |
|---|---|
| `ADMIN_PASSWORD` | já configurado; senha do `/admin` |
| `CENTERPAG_WEBHOOK_TOKEN` | já configurado; valida o webhook |
| `PERFECTPAY_API_KEY` | já configurado; chave da API da PerfectPay (o site ainda não a usa) |
| `RESEND_API_KEY` | todos os emails |
| `MACHINESMM_API_KEY` | já configurado; entrega dos seguidores (machinesmm.com) |
| `SMM_SERVICE_ID` | opcional: o serviço agora é escolhido em admin → Sistema → Machine SMM (este secret só vale se nada for escolhido lá) |
| `SMM_SERVICE_ID_NICHE` | idem, para pedidos nichados |
| `APIFY_TOKEN` | prévia do perfil no formulário: nome, seguidores e foto (actor `dami_studio/instagram-profile-scraper`) |
| `ADMIN_ALERT_EMAIL` | destino dos alertas (opcional) |

Os que já estão configurados ficam também no arquivo local `.env.secrets`, que fica fora do git. Guarde-os num gerenciador de senhas. Trocar `ADMIN_PASSWORD` encerra as sessões e invalida os links de descadastro já enviados.

## Como funciona

- **Pedido:** `POST /api/preorders` grava o pedido como `pending` e devolve o link de checkout.
- **Pagamento:** o webhook confirma só se email e `plan.code` baterem com um pedido pendente, ignora reenvios, manda a confirmação e envia à Machine SMM.
- **Entrega:** pedido pago vai sozinho para a Machine SMM. Pedidos acima do máximo do serviço são divididos em várias partes. A cada 5 min o cron atualiza o andamento: `dispatched` (em andamento) → `completed`; Partial/Canceled viram `dispatch_error` e geram alerta. No pedido, o admin pode pedir reposição (refill) ou cancelar.
- **Ofertas:** `/up1` → `/down1` → `/up2` → `/up3` → `/up4` → `/upsell01` → `/upsell02` → `/thank-you` é a ordem seguida por quem recusa. A PerfectPay define para onde vai quem aceita.
- **Falha na entrega:** o pedido fica como `dispatch_error`, sem reenvio automático. Confira na Machine SMM e use "Entregar" no admin.
- **Carrinho abandonado:** email 1 h depois (`25TODAY`) e 24 h depois (`INSTAFLOW50`), com link de descadastro. Só roda com Resend configurada e links reais.
- **Email em massa:** até 100 por vez pelo admin; a fila envia cerca de 10 por minuto.
- **Banco:** as tabelas são criadas no primeiro acesso. Mudanças futuras em colunas existentes precisam de migração.

## Teste do webhook

```sh
curl -X POST https://SEU_DOMINIO/api/preorders -H "Content-Type: application/json" \
  -d '{"instagramUsername":"teste","email":"teste@dominio.com","planSlug":"2k","niche":"aleatorio"}'

curl -X POST https://SEU_DOMINIO/api/webhook/centerpag -H "Content-Type: application/json" \
  -d '{"token":"SEU_TOKEN","code":"TESTE1","sale_status_enum":2,"customer":{"email":"teste@dominio.com"},"plan":{"code":"CODIGO_DO_PLANO"},"sale_amount":14.90}'
```

Esperado: `{"ok":true,"results":[{"status":"marked_paid"}]}`.

**Atenção:** com a Machine SMM configurada, esse teste faz uma compra real.
