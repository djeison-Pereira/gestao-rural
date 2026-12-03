# Sítio App

Aplicativo de celular para anotar e acompanhar o dia a dia do sítio.

**Abrir / instalar:** https://djeison-pereira.github.io/sitio-app/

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
- **Baias (planta interativa)**: corredor no meio e baias dos dois lados. Cada baia tem
  número, largura e fundo (ajustáveis arrastando a borda), quantos porcos, sexo e quantos
  comedouros pequenos e grandes. Mortes registradas na baia são descontadas da contagem.
- **Mortalidade / ocorrências**: data, quantidade, baia, causa provável.
- **Histórico de lotes**: lotes anteriores com resumo (duração, animais, ração total).

### 2. Açude
- **Medições da água**: data e hora, pH, oxigênio e amônia (feitas juntas, com o aparelho
  eletrônico); temperatura e transparência opcionais.
- **Tratador automático**: anota a programação (horários que liga, segundos ligado, gramas
  por segundo do motor). O app calcula a ração por vez, por dia e o total jogado; cada
  programação fica no histórico até ser trocada.
- **Peixes mortos**: data, quantidade, espécie, tamanho e causa provável, com a medição da
  água do mesmo dia ao lado.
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
Abrir https://djeison-pereira.github.io/sitio-app/ no Chrome do celular → menu ⋮ →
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
