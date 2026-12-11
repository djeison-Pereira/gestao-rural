# Modelo de dados

Todos os registros têm `id`, `criado_em`, `atualizado_em` e `criado_por` (quem anotou).

## Suinocultura (granja)

### `lote`
| campo | tipo | observação |
|---|---|---|
| nome | texto | ex.: "Lote 12" |
| data_entrada | data | |
| quantidade_animais | inteiro | |
| peso_medio_entrada_kg | decimal | opcional |
| dias_previstos | inteiro | duração prevista até carregar (ex.: 110) |
| data_prevista_carregamento | data | padrão = data_entrada + dias_previstos, editável |
| data_carregamento | data | preenchida quando o lote sai |
| peso_medio_saida_kg | decimal | opcional |
| status | enum | `ativo`, `encerrado` |
| observacoes | texto | |

Calculados: **dias de lote** = hoje − data_entrada; **dias para carregar** =
data_prevista_carregamento − hoje.

### `racao` (ração recebida / colocada nos funis)
| campo | tipo | observação |
|---|---|---|
| lote_id | ref | |
| data | data | dia que chegou |
| kg | decimal | aceita "15000" ou "15.000" |
| tipo | lista | fase: Pré-inicial, Inicial, Crescimento, Terminação, Outra |
| obs | texto | |

A tela mostra o total recebido no lote e o total por fase. O comedouro é tipo funil (à vontade): não há trato por horário. Ração do lote = soma destes
registros.

### `regulagem` (regulador do comedouro)
| campo | tipo | observação |
|---|---|---|
| data | data | vale até a próxima regulagem |
| posicao | texto | como ficou, do jeito que se fala (ex.: "furo 3") |
| motivo | texto | |
| obs | texto | |

### `vacinacao`
| campo | tipo |
|---|---|
| lote_id | ref |
| data | data |
| vacina | texto |
| dose | texto |
| observacoes | texto |

### `controle_rato`
| campo | tipo |
|---|---|
| data | data |
| produto | texto |
| local | texto |
| observacoes | texto |

### `ocorrencia_chiqueiro`
| campo | tipo | observação |
|---|---|---|
| lote_id | ref | |
| data | data | |
| tipo | enum | `morte`, `doenca`, `medicacao`, `outro` |
| quantidade | inteiro | |
| descricao | texto | |

### `baias` (baias e outros espaços da planta)
| campo | tipo | observação |
|---|---|---|
| tipo | lista | Baia, Escritório, Corredor vazio, Carregador, Outro; sem tipo = Baia |
| nome | texto | só para os espaços que não são baia (ex.: "depósito") |
| numero | inteiro | só baia; único entre as baias |
| lado | `A` / `B` | lado esquerdo / direito do corredor |
| ordem | inteiro | posição dentro do lado, de cima para baixo |
| largura | decimal | metros, ao longo do corredor (altura no desenho) |
| comprimento | decimal | metros, o fundo (largura no desenho) |
| porcos | inteiro | última contagem |
| contagem_em | data/hora | quando contou; mortes registradas depois são descontadas |
| sexo | lista | Machos, Fêmeas, Misto, — |
| com_pequenos / com_grandes | inteiro | comedouros tipo funil |
| obs | texto | |

Porcos, sexo e comedouros só valem para baia. A planta é desenhada na vertical (a granja tem
uns 100 m), dentro de uma caixa que rola, e mostra quantos metros estão desenhados em cada lado.

`ocorrencia_chiqueiro` ganha o campo `baia` (id da baia, opcional).

## Açude

### `povoamentos` (peixes alojados)
| campo | tipo | observação |
|---|---|---|
| data | data | dia que foram alojados |
| quantidade | inteiro | |
| especie | texto | opcional |
| peso | decimal | peso médio na entrada (g), opcional |
| obs | texto | |

Vale o alojamento mais recente: **dias de alojamento** = hoje − data; **peixes** = quantidade −
peixes mortos anotados a partir da data.

### `peixes_mortos`
| campo | tipo |
|---|---|
| data | data |
| quantidade | inteiro |
| especie | texto |
| tamanho | lista (Pequeno, Médio, Grande) |
| causa | texto |
| obs | texto |

### `medicao_agua`
| campo | tipo | observação |
|---|---|---|
| data_hora | data/hora | |
| ph | decimal | |
| oxigenio | decimal | mg/L |
| amonia | decimal | mg/L |
| temperatura | decimal | °C, opcional |
| transparencia | decimal | cm, opcional |
| obs | texto | |

pH, oxigênio e amônia são medidos de uma vez com o aparelho eletrônico; basta preencher pelo
menos uma medição.

### `tratador` (programação do tratador automático)
| campo | tipo | observação |
|---|---|---|
| data | data | vale a partir desta data até a próxima programação |
| horarios | lista de "HH:MM" | horários em que o motor liga |
| segundos | decimal | tempo ligado em cada horário |
| vazao | decimal | gramas que o motor joga por segundo |
| tipo | texto | tipo de ração |
| obs | texto | |

Calculados: kg por vez = segundos × vazão ÷ 1000; kg por dia = kg por vez × nº de horários;
total jogado = nº de acionamentos no período × kg por vez (no dia de hoje, contam só os
horários que já passaram).

### `racao_peixes` (ração dos peixes recebida)
| campo | tipo | observação |
|---|---|---|
| data | data | dia que chegou |
| kg | decimal | |
| tipo | texto | ex.: "extrusada 32% proteína, 4 a 6 mm"; lembra o último |
| valor | decimal | R$, opcional |
| obs | texto | |

Calculados: total recebido no mês e no geral (e valor gasto); **estoque estimado** = total
recebido − o que o tratador jogou desde a primeira entrega; **dias de ração** = estoque ÷ kg
por dia da programação atual. Alerta quando sobra para menos de 7 dias.

### `configuracao_faixas`
Faixa ideal de cada medição para destacar no gráfico e gerar alerta (editável em ⚙️):
pH 6,5 a 8,5 · oxigênio mínimo 4 mg/L · amônia máxima 1 mg/L.

## Piscina

### `limpeza_piscina`
| campo | tipo | observação |
|---|---|---|
| data | data | |
| servicos | lista | aspirar, escovar, peneirar, cloro, ajuste de pH, retrolavagem do filtro |
| produtos | texto | produto e quantidade |
| ph_medido | decimal | opcional |
| cloro_medido | decimal | opcional |
| observacoes | texto | |

## Trabalho (tarefas)

### `trabalhos`
| campo | tipo | observação |
|---|---|---|
| descricao | texto | o que fazer |
| data | data | para que dia |
| feita | booleano | sem o campo = feita (registros do antigo diário de trabalho) |

Registros antigos ainda podem ter `area`, `quem`, `horas` e `gasto`; continuam guardados, mas a
tela não pede mais esses campos.

## Configuração (`config`)
| campo | observação |
|---|---|
| nome | quem usa este celular (vai em `criado_por`) |
| abas | `{ chiqueiro, acude, piscina, trabalho }`: true = aba ligada |
| introFeita | já passou pela introdução; quem já tinha dados é marcado como feito |
| diasLote, phMin, phMax, o2Min, amoniaMax, diasSemMedir | ajustes |
