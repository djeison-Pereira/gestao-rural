# Modelo de dados

Todos os registros têm `id`, `criado_em`, `atualizado_em` e `criado_por` (quem anotou).

## Chiqueiro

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

### `baias`
| campo | tipo | observação |
|---|---|---|
| numero | inteiro | único |
| lado | `A` / `B` | lado de cima / de baixo do corredor |
| ordem | inteiro | posição dentro do lado |
| largura | decimal | metros, ao longo do corredor |
| comprimento | decimal | metros, o fundo |
| porcos | inteiro | última contagem |
| contagem_em | data/hora | quando contou; mortes registradas depois são descontadas |
| sexo | lista | Machos, Fêmeas, Misto, — |
| com_pequenos / com_grandes | inteiro | comedouros tipo funil |
| obs | texto | |

`ocorrencia_chiqueiro` ganha o campo `baia` (id da baia, opcional).

## Açude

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

## Diário de trabalho

### `trabalho`
| campo | tipo | observação |
|---|---|---|
| data | data | |
| area | enum | chiqueiro, açude, piscina, cerca, roça, manutenção, outro |
| descricao | texto | |
| quem | texto | |
| horas | decimal | opcional |
| gasto_reais | decimal | opcional |
