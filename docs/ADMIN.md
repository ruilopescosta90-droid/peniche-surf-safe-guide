# Admin Peniche Surf & Mar

Estado: construído localmente na branch `codex/admin-gestao`. Não está publicado.
Não fazer push/PR/merge/publish sem aprovação de Rui.

## O que existe

- `/admin` privado, pensado para telemóvel, sem registo público.
- Painel: pareceres ativos/a expirar, feedback por tratar, praias por rever.
- Praias: nome, avisos PT/EN/FR/ES, tipo de surf, nível mínimo, exposições de
  surf/banho separadas, abrigo de banho e marca “por rever”.
- Pareceres manuais surf/banho com nota PT/EN/FR/ES, autor visível, início/fim,
  validade máxima de 48 h, revogação e expiração automática.
- Feedback: filtro por praia/estado, detalhe e marcar visto/tratado/reabrir.
- SEO por página/idioma e definições de contacto/responsável legal.
- Parceiros: estrutura preparada, desativada por defeito e ainda não visível ao
  público nem ligada a vendas.
- Registo de alterações: quem, quando, ação e entidade.

A app pública lê conteúdo/pareceres ativos por server function. Se as tabelas
ainda não existirem, estiverem vazias ou a base falhar, usa os valores atuais do
código. O mapa continua protagonista.

## Regras de segurança do parecer

- Nunca escrever “seguro para banho” / “safe to swim” (bloqueado na validação e
  na base de dados).
- Banho manual pode piorar sempre. Só pode melhorar um nível face ao automático,
  nunca fica “Bom” sem nadador-salvador assegurado e nunca salta de “Perigoso”
  para “Precaução/Bom”.
- Surf manual respeita nível do utilizador. Spot condicional ou sem onda nunca
  fica “Ideal”; contrariar spot sem onda exige justificação explícita e fica no
  máximo “Médio”.
- Parecer expirado/revogado não aparece na app pública.
- Na praia, a app mostra nota, autor, validade e aviso de que não é garantia.

## Passo que falta 1 — criar tabelas com migração registada

Não correr SQL solto nem editar `drizzle/` à mão.

1. Rui aprova push/PR/merge desta branch, ou aprova pedir já ao agente Lovable.
2. Pedir ao agente Lovable, no projeto Peniche Surf Safe Guide, para aplicar
   `docs/admin-migration.sql` como migração registada e regenerar tipos Supabase.
3. Confirmar tabelas `beach_content`, `manual_assessments`, `site_settings`,
   `seo_pages`, `partners`, `admin_audit_log` e colunas de estado em
   `beach_feedback`, com RLS e sem grants para `anon`.
4. Só depois publicar a versão com `/admin`.

## Passo que falta 2 — criar/ativar a conta admin de Rui

Não há conta admin criada e nenhuma password deve passar pelo chat.

1. No Lovable Cloud/Supabase do projeto, abrir Authentication → Users.
2. Desativar registo público/sign-ups, se estiver ativo.
3. Criar utilizador com o email de Rui e uma password definida por Rui nessa
   página oficial. Confirmar email se o Supabase pedir.
4. Copiar o UUID desse utilizador.
5. Pedir ao agente Lovable (ou SQL editor do projeto) para inserir a role:

```sql
insert into public.user_roles (user_id, role)
values ('<UUID_DO_UTILIZADOR_DE_RUI>', 'admin')
on conflict (user_id, role) do nothing;
```

6. Rui entra em `/admin` com email/password. Se entrar mas não tiver role, o
   servidor recusa o painel.

## Checklist de teste no telemóvel depois de migração + publish

1. Abrir `/admin`: aparece login, sem opção de registo.
2. Entrar como Rui: painel abre; sair e tentar password errada falha.
3. Editar aviso PT de uma praia, guardar, abrir a praia na app e confirmar texto.
4. Criar parecer de teste identificado como teste, validade de 1 h; confirmar
   caixa na praia e pin/veredito coerente; revogar e confirmar que desaparece.
5. Tentar validade >48 h e nota “seguro para banho”: deve recusar.
6. No feedback, filtrar Consolação e marcar visto/tratado; não apagar a linha de
   teste que Rui mandou deixar ficar.
7. Guardar SEO/definições vazias: app pública continua normal.
8. Ver Registo: alterações aparecem com autor e hora.
