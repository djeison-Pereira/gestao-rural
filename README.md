# Gestão Rural

Aplicativo web progressivo (PWA) para a gestão de propriedades rurais: produção de suínos, piscicultura e rotina de tarefas, com indicadores calculados automaticamente e uso pensado para o celular.

**Acessar o app:** https://djeison-pereira.github.io/gestao-rural/
**Tecnologias:** HTML, CSS e JavaScript puros · Service Worker · Web App Manifest · GitHub Pages

---

## Visão geral

No campo, boa parte do controle da produção ainda fica no papel ou na memória: quando o lote entrou, quanta ração chegou, como estava a água do açude na semana passada. O Gestão Rural reúne esses registros num só lugar e transforma as anotações em informação útil, como dias de lote, previsão de carregamento, estoque de ração e alertas de qualidade da água.

O app é instalado direto pelo navegador, sem loja de aplicativos, e mantém os dados no próprio aparelho, o que garante acesso mesmo onde a conexão é instável.

## Funcionalidades

### Suinocultura (granja)
- **Gestão de lotes:** data de entrada, quantidade de animais e peso médio, com cálculo automático dos dias de lote e contagem regressiva até o carregamento.
- **Ração por fase:** registro de recebimentos (pré-inicial, inicial, crescimento e terminação), com totais por lote e por fase.
- **Comedouros:** histórico de regulagens, com o motivo de cada ajuste.
- **Sanidade e ocorrências:** vacinação, controle de roedores, mortalidade e ocorrências por baia.
- **Planta interativa da granja:** baias e demais espaços editáveis por arraste (tamanho e ordem), com animais, sexo e comedouros por baia; as mortes registradas são descontadas da contagem.
- **Histórico de lotes:** resumo dos lotes encerrados (duração, animais e ração total).

### Piscicultura (açude)
- **Alojamento:** espécie, quantidade e data, com o saldo de peixes descontando a mortalidade.
- **Qualidade da água:** pH, oxigênio dissolvido, amônia, temperatura e transparência, com gráfico histórico e faixa ideal destacada.
- **Alertas:** aviso quando uma medição sai da faixa ideal ou quando passa tempo demais sem medir.
- **Tratador automático:** registro da programação, com cálculo da ração por acionamento, por dia e acumulada.
- **Estoque de ração:** estimativa do saldo e de quantos dias ele ainda dura.
- **Mortalidade:** registro com a medição da água do mesmo dia ao lado, para ajudar a identificar a causa.

### Piscina e tarefas
- **Piscina:** histórico de limpezas e produtos usados, com os dias desde a última limpeza.
- **Tarefas:** calendário mensal com status (a fazer, atrasada, concluída); tarefas atrasadas aparecem automaticamente no dia atual.

### Geral
- Painel inicial com o resumo de cada módulo e atalhos rápidos.
- Configuração guiada no primeiro acesso; cada módulo pode ser ligado ou desligado.
- Backup e restauração dos dados (JSON) e exportação de cada módulo para planilha (CSV).

## Arquitetura e decisões técnicas

- **PWA sem frameworks e sem etapa de build:** o app é pequeno, não tem dependências para manter e é publicado copiando os arquivos.
- **Offline-first:** um service worker guarda o app em cache e os registros ficam no armazenamento local do navegador, com pedido de armazenamento persistente. A migração para IndexedDB está prevista caso o volume cresça (por exemplo, com fotos).
- **Formulários declarativos:** os campos de cada coleção são descritos por dados (`FORMS` em `app.js`); incluir um campo novo é acrescentar uma linha.
- **Mobile-first:** poucos toques por registro, campos grandes e números com vírgula decimal (`23,5`).
- **Publicação contínua:** cada push na branch `main` publica a nova versão no GitHub Pages.

Mais detalhes em [docs/decisoes.md](docs/decisoes.md).

## Estrutura do projeto

| Arquivo | Função |
|---|---|
| `index.html` | Estrutura da página (topo, abas e diálogos) |
| `app.js` | Dados, formulários, telas, cálculos e backup |
| `style.css` | Estilos, com layout pensado para celular |
| `sw.js` | Service worker (cache e uso offline) |
| `manifest.webmanifest`, `icons/` | Instalação na tela inicial |
| `docs/` | Modelo de dados, decisões técnicas e roadmap |

## Como usar

### Instalar no celular
- **Android:** abrir o link do app no Chrome → menu ⋮ → **Instalar app** (ou **Adicionar à tela inicial**).
- **iPhone:** abrir no Safari → **Compartilhar** → **Adicionar à Tela de Início**.

### Rodar localmente
```powershell
python -m http.server 5173
```
Depois, abrir http://localhost:5173.

## Dados e privacidade

Os dados ficam somente no aparelho e não são enviados a nenhum servidor nem ao GitHub. Para não perder nada, use ⚙️ → **Baixar backup** periodicamente; o mesmo arquivo serve para levar os dados a outro aparelho com **Restaurar backup**.

## Roadmap

- [ ] Login e sincronização entre vários aparelhos (Supabase ou Firebase)
- [ ] Registro de quem fez cada anotação
- [ ] Fotos nos registros
- [ ] Relatório por lote: duração, ração total, conversão alimentar e mortalidade
- [ ] Lembretes de vacinação e de carregamento

Etapas e andamento em [docs/roadmap.md](docs/roadmap.md).

## Documentação

- [Modelo de dados](docs/modelo-de-dados.md): coleções, campos e cálculos.
- [Decisões técnicas](docs/decisoes.md): escolhas de tecnologia e pontos em aberto.
- [Roadmap](docs/roadmap.md): etapas do desenvolvimento.

---

Desenvolvido por **Djeison Diogo Pereira** · [LinkedIn](https://www.linkedin.com/in/djeison-pereira-990b4b183) · [GitHub](https://github.com/djeison-Pereira)
