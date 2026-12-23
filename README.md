# Peniche Surf Safe Guide

Cria uma Progressive Web App (PWA) mobile-first em português chamada "Peniche Surf & Mar", focada em condições de surf, segurança costeira e comércio local em Peniche, Portugal.

Design:
- Visual moderno, limpo, com modo claro e escuro automático, botões grandes fáceis de usar ao sol e navegação inferior com 3 separadores: "Praias", "Segurança", "Parceiros".

Funcionalidades principais:
1. Separador "Praias":
   - Lista as praias: Supertubos, Cantinho da Baía, Lagido, Molhe Leste, Consolação e Porto Batel.
   - Usa dados reais em tempo real da API gratuita Open-Meteo (coordenadas de Peniche: lat 39.35, lon -9.38) para mostrar altura da onda, período, direção e velocidade do vento.
   - Cria uma lógica simples de recomendação (ex: vento Norte favorece Supertubos e Molhe Leste; vento Sul favorece Cantinho da Baía e Lagido) e mostra um indicador visual (Ideal, Médio, Difícil) e nível recomendado (Iniciante, Intermédio, Avançado).
   - Dentro de cada praia, inclui um cartão destacado "Escola Recomendada nesta Praia" com botão de contacto direto para WhatsApp.

2. Separador "Segurança":
   - Informação prática de segurança balnear: aviso sobre fundos de rocha vs areia, como identificar e sair de um agueiro (corrente de retorno), horários de marés e botões rápidos de emergência (112 e Capitania do Porto de Peniche).

3. Separador "Parceiros":
   - Diretório de negócios locais divididos por categorias: Escolas de Surf, Alojamento, Restaurantes/Cafés e Surf Shops.
   - Cada parceiro tem foto, descrição curta, botão de direções (Google Maps) e um botão "Ver Oferta / Cupão" que abre um código promocional para mostrar no local.
   - Inclui um botão discreto no fundo: "Tens um negócio em Peniche? Anuncia aqui" que abre um formulário simples de contacto.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://peniche-surf-safe-guide.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/40a5a113-7615-454d-a05e-cb691536f1b1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
