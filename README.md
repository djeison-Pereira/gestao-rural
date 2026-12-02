# Sítio App

Aplicativo de celular para anotar e acompanhar o dia a dia do sítio.

A ideia surgiu para ajudar a anotar sempre o pH da água do açude e as outras medições, e
também acompanhar o lote do chiqueiro: quantos dias tem, quanto falta para carregar,
ração, vacinas, veneno para rato etc.

## Divisões

### 1. Chiqueiro
- **Lote atual**: data de entrada, quantidade de animais, peso médio de entrada.
- **Dias de lote**: calculado automaticamente a partir da data de entrada.
- **Previsão de carregamento**: data prevista (configurável, ex.: entrada + N dias) e
  **quantos dias faltam**.
- **Ração**: quantidade fornecida (kg), horários, tipo de ração, entrega de ração recebida.
- **Vacinação**: data, vacina, dose, observações.
- **Veneno para rato**: data, local onde foi posto, produto.
- **Mortalidade / ocorrências**: data, quantidade, causa provável.
- **Histórico de lotes**: lotes anteriores com resumo (duração, animais, ração total).

### 2. Açude
- **Medições da água**: data e hora, pH, temperatura, oxigênio dissolvido, amônia,
  transparência, outras que forem surgindo.
- **Alimentação dos peixes**: quantidade, horário.
- **Gráfico do pH** (e das outras medições) ao longo do tempo, com faixa ideal destacada.
- **Alertas**: aviso quando a medição sai da faixa ideal ou quando passa X dias sem medir.

### 3. Piscina
- **Limpezas**: data, o que foi feito (aspirar, escovar, cloro, pH, filtro), produtos e
  quantidades.
- **Dias desde a última limpeza** na tela inicial.

### 4. Diário de trabalho
- **O que foi feito em cada dia**: data, descrição, quem fez, área (chiqueiro, açude,
  piscina, cerca, roça, manutenção...), horas trabalhadas, gastos.
- Busca e filtro por área e por período.

## Tela inicial (resumo)
- Chiqueiro: lote com **X dias**, faltam **Y dias** para carregar.
- Açude: último pH (e quando foi medido).
- Piscina: última limpeza há **Z dias**.
- Botões rápidos: "Anotar pH", "Anotar ração", "Anotar trabalho do dia".

## Requisitos
- Funcionar **sem internet** (no sítio o sinal pode ser fraco) e sincronizar quando tiver.
- Fácil de usar no celular: poucos toques para anotar, campos grandes.
- Mais de uma pessoa usando (irmãos) vendo os mesmos dados.
- Exportar os dados (planilha/CSV) e fazer backup.

## Tecnologia (proposta)
Ver [docs/decisoes.md](docs/decisoes.md). Resumo: começar como **PWA** (app web instalável
no celular, funciona offline), publicado no GitHub Pages; sincronização entre celulares numa
segunda etapa.

## Documentação
- [docs/modelo-de-dados.md](docs/modelo-de-dados.md): tabelas e campos.
- [docs/roadmap.md](docs/roadmap.md): etapas do desenvolvimento.
- [docs/decisoes.md](docs/decisoes.md): decisões de tecnologia.
