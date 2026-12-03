# Roadmap

## Etapa 0: ideia (atual)
- [x] Definir divisões e o que anotar em cada uma.
- [x] Rascunho do modelo de dados.
- [ ] Validar com quem vai usar no dia a dia (quais medições do açude, quantos dias de lote
      até carregar, horários de trato).

## Etapa 1: MVP no celular (offline, um aparelho)
- [x] PWA instalável, dados guardados no próprio celular (localStorage).
- [x] Tela inicial com o resumo (dias de lote, dias para carregar, último pH, última limpeza).
- [x] Cadastro de lote e registros de ração, vacina, veneno para rato, ocorrências; encerrar
      lote e histórico de lotes.
- [x] Registro de medições do açude, gráfico do pH com faixa ideal e alertas.
- [x] Registro de limpeza da piscina.
- [x] Diário de trabalho com filtro por área e totais do mês.
- [x] Backup (baixar/restaurar JSON) e exportar CSV para planilha.
- [ ] Publicar no GitHub Pages (precisa deixar o repositório público ou ter plano pago).
- [ ] Testar no celular de verdade com quem vai usar.

## Etapa 2: vários celulares
- [ ] Login simples e sincronização (ex.: Supabase ou Firebase).
- [ ] Mostrar quem anotou cada registro.

## Etapa 3: extras
- [ ] Gráficos das medições com faixa ideal.
- [ ] Alertas/lembretes: pH fora da faixa, dias sem medir, vacina programada, carregamento
      chegando.
- [ ] Fotos nos registros.
- [ ] Relatório por lote (duração, ração total, conversão alimentar, mortalidade).
