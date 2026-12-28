# Roadmap

- [ ] (base de dados feita: user_roles, has_role, registo desativado; faltam as páginas e a conta do dono — à espera de confirmação) Painel de administração em /admin: login por email e palavra-passe, registo público desativado, só ruilopescosta90@gmail.com como admin, papéis em user_roles + has_role (security definer), verificação em RLS e no servidor, fora da navegação e com noindex, sem tocar nas páginas públicas.
- [x] Create private table public.beach_feedback by recorded migration (exact SQL from the owner; no UI or logic changes, no publish).
- [x] Migração registada backend/admin (0004_backend_admin): colunas de revisão em beach_feedback e tabelas beach_content, manual_assessments, site_settings, seo_pages, partners, admin_audit_log; sem UI, sem publish, sem conta admin.
