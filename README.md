# App de Gestão Rural

Aplicativo de celular para anotar e acompanhar o dia a dia do sítio.

**Abrir / instalar:** https://djeison-pereira.github.io/gestao-rural/

A ideia surgiu para ajudar a anotar sempre o pH da água do açude e as outras medições, e
também acompanhar o lote do chiqueiro: quantos dias tem, quanto falta para carregar,
ração, vacinas, veneno para rato etc.

## Divisões

### 1. Chiqueiro
- **Lote atual**: data de entrada, quantidade de animais, peso médio de entrada.
- **Dias de lote**: calculado automaticamente a partir da data de entrada.
- **Previsão de carregamento**: data prevista (configurável, ex.: entrada + N dias) e
  **quantos dias faltam**.
- **Ração recebida**: dia que chegou, kg, fase (pré-inicial, inicial, crescimento,
  terminação) e observações; total recebido no lote e por fase. Os porcos comem à vontade no comedouro tipo funil,
  então não há trato para anotar: a ração do lote é a soma do que foi recebido/colocado.
- **Regulagem do comedouro**: como ficou o regulador do funil e por quê; cada regulagem fica
  no histórico até a próxima mudança.
- **Vacinação**: data, vacina, dose, observações.
- **Veneno para rato**: data, local onde foi posto, produto.
- **Planta do chiqueiro (interativa)**: na aba Chiqueiro aparece só o resumo (porcos, baias,
  comedouros); tocando nele abre a planta numa tela própria, desenhada na vertical, com rolagem
  (o chiqueiro tem uns 100 m): corredor no meio, de cima a baixo, e espaços dos dois lados. Além das baias dá
  para pôr escritório, corredor vazio, carregador ou outro espaço. Cada espaço tem comprimento
  e fundo (ajustáveis arrastando a borda); cada baia tem número, quantos porcos, sexo e quantos
  comedouros pequenos e grandes. Mortes registradas na baia são descontadas da contagem.
- **Mortalidade / ocorrências**: data, quantidade, baia, causa provável.
- **Histórico de lotes**: lotes anteriores com resumo (duração, animais, ração total).

### 2. Açude
- **Peixes alojados**: dia que foram alojados, quantos, espécie; o app mostra os dias de
  alojamento e quantos peixes restam, descontando os mortos anotados.
- **Medições da água**: data e hora, pH, oxigênio e amônia (feitas juntas, com o aparelho
  eletrônico); temperatura e transparência opcionais.
- **Tratador automático**: anota a programação (horários que liga, segundos ligado, gramas
  por segundo do motor). O app calcula a ração por vez, por dia e o total jogado; cada
  programação fica no histórico até ser trocada.
- **Ração dos peixes recebida**: dia que chegou, kg, tipo, valor pago. O app soma o recebido
  e, descontando o que o tratador jogou, estima quanto tem em estoque e para quantos dias dá.
- **Peixes mortos**: data, quantidade, espécie, tamanho e causa provável, com a medição da
  água do mesmo dia ao lado.
- **Gráfico do pH** (e das outras medições) ao longo do tempo, com faixa ideal destacada.
- **Alertas**: aviso quando a medição sai da faixa ideal ou quando passa X dias sem medir.

### 3. Piscina
- **Limpezas**: data, o que foi feito (aspirar, escovar, cloro, pH, filtro), produtos e
  quantidades.
- **Dias desde a última limpeza** na tela inicial.

### 4. Trabalho (tarefas)
- **Calendário do mês**: cada dia mostra um ponto se tem tarefa (laranja: a fazer, vermelho:
  atrasada, verde: tudo feito). Tocar num dia mostra as tarefas dele.
- **Tarefas do dia**: marcar como feita; "+ Tarefa" pede o que fazer e para que dia.
- Em "hoje" aparecem também as tarefas atrasadas de dias anteriores.

## Primeiro uso e abas
- Na primeira vez o app faz uma **introdução**: pede o nome e quais partes vão usar
  (Chiqueiro, Açude, Piscina, Trabalho). Escolhendo Chiqueiro, pede o dia que os porcos foram
  alojados e quantos (vira o primeiro lote); escolhendo Açude, o dia que os peixes foram
  alojados e quantos.
- Em ⚙️ → **Abas do app** dá para ligar e desligar cada aba depois. Aba desligada some da
  barra de baixo e da tela inicial; os dados continuam guardados.

## Tela inicial (resumo)
- Chiqueiro: lote com **X dias**, faltam **Y dias** para carregar.
- Açude: último pH (e quando foi medido), peixes e dias de alojamento.
- Piscina: última limpeza há **Z dias**.
- Tarefas de hoje (dá para marcar como feita ali mesmo).
- Botões rápidos só das abas ligadas.

## Requisitos
- Funcionar **sem internet** (no sítio o sinal pode ser fraco) e sincronizar quando tiver.
- Fácil de usar no celular: poucos toques para anotar, campos grandes.
- Mais de uma pessoa usando (irmãos) vendo os mesmos dados.
- Exportar os dados (planilha/CSV) e fazer backup.

## Tecnologia
**PWA** em HTML/CSS/JavaScript puro, sem etapa de build: app web instalável no celular que
funciona offline. Ver [docs/decisoes.md](docs/decisoes.md).

| arquivo | o que é |
|---|---|
| `index.html` | casca da página (topo, abas, diálogo) |
| `app.js` | dados, formulários, telas, backup |
| `style.css` | visual (pensado para celular) |
| `sw.js` | service worker: abre sem internet |
| `manifest.webmanifest`, `icons/` | instalação na tela inicial |

### Rodar no computador
```powershell
python -m http.server 5173
```
Depois abrir http://localhost:5173.

### Instalar no celular
Abrir https://djeison-pereira.github.io/gestao-rural/ no Chrome do celular → menu ⋮ →
**Instalar app / Adicionar à tela inicial**. No iPhone: Safari → Compartilhar →
**Adicionar à Tela de Início**. Cada `git push` na `main` publica a versão nova.

### Onde ficam os dados
No próprio celular (armazenamento do navegador). **Não** vão para o GitHub. Para não perder,
usar ⚙️ → **Baixar backup** de vez em quando; o mesmo arquivo serve para passar os dados para
outro celular (**Restaurar backup**). Também dá para baixar cada parte como planilha (CSV).

## Documentação
- [docs/modelo-de-dados.md](docs/modelo-de-dados.md): tabelas e campos.
- [docs/roadmap.md](docs/roadmap.md): etapas do desenvolvimento.
- [docs/decisoes.md](docs/decisoes.md): decisões de tecnologia.
