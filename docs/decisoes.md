# Decisões de tecnologia

## Por que PWA primeiro
- Instala no celular pelo navegador ("Adicionar à tela inicial"), sem Play Store.
- Funciona offline com service worker + IndexedDB, importante no sítio.
- Atualizar é só publicar de novo; hospedagem grátis no GitHub Pages.
- Se um dia precisar de app nativo, dá para empacotar (Capacitor) ou migrar para
  React Native/Expo reaproveitando a lógica.

## Pontos em aberto
- Framework da interface: HTML/JS puro × React/Vite (decidir no início da Etapa 1).
- Sincronização entre irmãos: Supabase × Firebase × planilha Google (Etapa 2).
- Repositório privado: o GitHub Pages em repositório privado exige plano pago; para publicar
  de graça, tornar o repositório público (os **dados** ficam no celular/banco, não no repo).
