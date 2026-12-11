# Decisões de tecnologia

## Por que PWA primeiro
- Instala no celular pelo navegador ("Adicionar à tela inicial"), sem Play Store.
- Funciona offline com service worker + IndexedDB, importante no sítio.
- Atualizar é só publicar de novo; hospedagem grátis no GitHub Pages.
- Se um dia precisar de app nativo, dá para empacotar (Capacitor) ou migrar para
  React Native/Expo reaproveitando a lógica.

## Decidido na Etapa 1
- **HTML/JS puro, sem build**: o app é pequeno; sem dependências para atualizar e dá para
  publicar copiando os arquivos.
- **localStorage** em vez de IndexedDB: o volume é pequeno (texto; anos de anotações cabem em
  poucos MB) e o código fica bem mais simples. O app pede ao navegador armazenamento
  persistente. Se crescer (fotos), migrar para IndexedDB.
- **Formulários descritos por dados** (`FORMS` em `app.js`): para adicionar um campo novo,
  basta incluir uma linha na lista de campos da coleção.
- Números aceitam vírgula (`23,5`).

## Pontos em aberto
- Sincronização entre aparelhos e usuários: Supabase × Firebase × planilha Google (Etapa 2).
- Repositório privado: o GitHub Pages em repositório privado exige plano pago; para publicar
  de graça, tornar o repositório público (os **dados** ficam no celular/banco, não no repo).
