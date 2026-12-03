'use strict';

const VERSAO = '0.1.0';
const CHAVE = 'sitio-app:v1';

/* =====================================================================
   Dados (guardados no próprio celular, em localStorage)
   ===================================================================== */

const CONFIG_PADRAO = {
  nome: '',          // quem está usando este celular (vai em "criado_por")
  diasLote: 115,     // duração padrão do lote até carregar
  phMin: 6.5,        // faixa ideal do pH do açude
  phMax: 8.5,
  o2Min: 4,          // oxigênio mínimo (mg/L)
  amoniaMax: 1,      // amônia máxima (mg/L)
  diasSemMedir: 3,   // avisar se passar disso sem medir o açude
};

const COLECOES = ['lotes', 'racao', 'vacinas', 'ratos', 'ocorrencias', 'regulagem', 'baias', 'medicoes', 'tratador', 'peixes_mortos', 'piscina', 'trabalhos'];

function vazio() {
  const d = { config: { ...CONFIG_PADRAO } };
  COLECOES.forEach((c) => { d[c] = []; });
  return d;
}

function normalizar(d) {
  const base = vazio();
  if (!d || typeof d !== 'object') return base;
  COLECOES.forEach((c) => { base[c] = Array.isArray(d[c]) ? d[c] : []; });
  base.config = { ...CONFIG_PADRAO, ...(d.config || {}) };
  return base;
}

function carregar() {
  try { return normalizar(JSON.parse(localStorage.getItem(CHAVE))); } catch { return vazio(); }
}

let db = carregar();

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(db));
  } catch (e) {
    avisar('Não consegui salvar! Faça um backup em ⚙️.');
    throw e;
  }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function inserir(col, obj) {
  const t = new Date().toISOString();
  const r = { id: uid(), criado_em: t, atualizado_em: t, criado_por: db.config.nome || '', ...obj };
  db[col].push(r);
  salvar();
  return r;
}

function atualizar(col, id, obj) {
  const r = db[col].find((x) => x.id === id);
  if (!r) return;
  Object.assign(r, obj, { atualizado_em: new Date().toISOString() });
  salvar();
}

function remover(col, id) {
  db[col] = db[col].filter((x) => x.id !== id);
  salvar();
}

/* =====================================================================
   Datas e formatação
   ===================================================================== */

const pad = (n) => String(n).padStart(2, '0');
const isoDia = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoje = () => isoDia(new Date());
function agora() {
  const d = new Date();
  return `${isoDia(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function paraData(s) {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}
/** Dias de `a` até `b` (b − a), contando só a data. */
const difDias = (a, b) => Math.round((paraData(b) - paraData(a)) / 86400000);
function somarDias(s, n) {
  const d = paraData(s);
  d.setDate(d.getDate() + n);
  return isoDia(d);
}
function fmtData(s) {
  if (!s) return '';
  const [y, m, d] = s.slice(0, 10).split('-');
  let r = `${d}/${m}/${y}`;
  if (s.length > 10) r += ' ' + s.slice(11, 16);
  return r;
}
function fmtNum(n, casas = 1) {
  if (n === null || n === undefined || n === '' || Number.isNaN(n)) return '';
  return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: casas });
}
const plural = (n, um, varios) => `${fmtNum(n, 0)} ${Math.abs(n) === 1 ? um : varios}`;
function haQuanto(s) {
  const d = difDias(s, hoje());
  if (d === 0) return 'hoje';
  if (d === 1) return 'ontem';
  if (d < 0) return `daqui a ${plural(-d, 'dia', 'dias')}`;
  return `há ${plural(d, 'dia', 'dias')}`;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const quando = (r) => r.data_hora || r.data || '';
const ordenar = (lista) => [...lista].sort((a, b) => quando(b).localeCompare(quando(a)) || (b.criado_em || '').localeCompare(a.criado_em || ''));
const ultimo = (col) => ordenar(db[col])[0];
const soma = (lista, k) => lista.reduce((t, r) => t + (Number(r[k]) || 0), 0);

/* =====================================================================
   Formulários: cada coleção descreve seus campos
   ===================================================================== */

const FASES_RACAO = ['Pré-inicial', 'Inicial', 'Crescimento', 'Terminação', 'Outra'];
const AREAS = ['Chiqueiro', 'Açude', 'Piscina', 'Cerca', 'Roça', 'Manutenção', 'Outro'];
const SERVICOS_PISCINA = ['Aspirar', 'Escovar', 'Peneirar', 'Cloro', 'Ajuste de pH', 'Algicida', 'Clarificante', 'Retrolavagem do filtro', 'Limpar pré-filtro', 'Completar água'];

// t: text | num | date | datetime | select | area | checks
// req: obrigatório · def: valor padrão · lembrar: usa o último valor digitado · edicao: só aparece ao editar
const obs = { k: 'obs', l: 'Observações', t: 'area' };
const FORMS = {
  lotes: {
    titulo: 'Lote', campos: [
      { k: 'nome', l: 'Nome do lote', t: 'text', req: 1, ph: 'Ex.: Lote 12', def: () => `Lote ${db.lotes.length + 1}` },
      { k: 'data_entrada', l: 'Data de entrada', t: 'date', req: 1, def: hoje },
      { k: 'quantidade', l: 'Quantidade de animais', t: 'num', req: 1, int: 1 },
      { k: 'peso_entrada', l: 'Peso médio na entrada (kg)', t: 'num' },
      { k: 'dias_previstos', l: 'Dias previstos até carregar', t: 'num', req: 1, int: 1, def: () => db.config.diasLote },
      { k: 'data_carregamento', l: 'Data em que carregou (encerra o lote)', t: 'date', edicao: 1 },
      { k: 'peso_saida', l: 'Peso médio na saída (kg)', t: 'num', edicao: 1 },
      obs,
    ],
  },
  racao: {
    titulo: 'Ração recebida', lote: 1, campos: [
      { k: 'data', l: 'Dia que chegou', t: 'date', req: 1, def: hoje },
      { k: 'kg', l: 'Quantidade (kg)', t: 'num', req: 1, ph: 'Ex.: 15000 (15 mil kg)' },
      { k: 'tipo', l: 'Fase da ração', t: 'select', op: FASES_RACAO, lembrar: 1, def: () => FASES_RACAO[0] },
      obs,
    ],
  },
  regulagem: {
    titulo: 'Regulagem do comedouro', campos: [
      { k: 'data', l: 'Data em que mudou', t: 'date', req: 1, def: hoje },
      { k: 'posicao', l: 'Como ficou o regulador', t: 'text', req: 1, ph: 'Ex.: furo 3, meia abertura',
        ajuda: 'Do jeito que vocês falam. O importante é dar para comparar com as próximas mudanças.' },
      { k: 'motivo', l: 'Por que mudou', t: 'text', ph: 'Ex.: sobrando ração no cocho' },
      obs,
    ],
  },
  vacinas: {
    titulo: 'Vacinação', lote: 1, campos: [
      { k: 'data', l: 'Data', t: 'date', req: 1, def: hoje },
      { k: 'vacina', l: 'Vacina / medicamento', t: 'text', req: 1 },
      { k: 'dose', l: 'Dose', t: 'text', ph: 'Ex.: 2 ml, 1ª dose' },
      { k: 'animais', l: 'Quantos animais', t: 'num', int: 1 },
      obs,
    ],
  },
  ratos: {
    titulo: 'Veneno para rato', campos: [
      { k: 'data', l: 'Data', t: 'date', req: 1, def: hoje },
      { k: 'local', l: 'Onde foi posto', t: 'text', req: 1, lembrar: 1 },
      { k: 'produto', l: 'Produto', t: 'text', lembrar: 1 },
      obs,
    ],
  },
  ocorrencias: {
    titulo: 'Ocorrência', lote: 1, campos: [
      { k: 'data', l: 'Data', t: 'date', req: 1, def: hoje },
      { k: 'tipo', l: 'Tipo', t: 'select', op: ['Morte', 'Doença', 'Medicação', 'Outro'], def: () => 'Morte' },
      { k: 'quantidade', l: 'Quantidade de animais', t: 'num', int: 1, def: () => 1 },
      { k: 'baia', l: 'Baia', t: 'select', se: () => db.baias.length > 0,
        op: () => [{ v: '', l: 'Não sei / nenhuma' }, ...baiasOrdenadas().map((b) => ({ v: b.id, l: `Baia ${b.numero}` }))] },
      { k: 'descricao', l: 'O que aconteceu', t: 'area' },
    ],
  },
  baias: {
    titulo: 'Baia', campos: [
      { k: 'numero', l: 'Número da baia', t: 'num', int: 1, req: 1, def: () => proximoNumeroBaia() },
      { k: 'lado', l: 'Lado do corredor', t: 'select', op: [{ v: 'A', l: 'Lado de cima' }, { v: 'B', l: 'Lado de baixo' }], def: () => 'A' },
      { k: 'largura', l: 'Largura, ao longo do corredor (m)', t: 'num', req: 1, lembrar: 1, def: () => 3 },
      { k: 'comprimento', l: 'Fundo (m)', t: 'num', req: 1, lembrar: 1, def: () => 4 },
      { k: 'porcos', l: 'Quantos porcos tem agora', t: 'num', int: 1,
        ajuda: 'As mortes registradas nesta baia depois desta contagem são descontadas sozinhas.' },
      { k: 'sexo', l: 'Sexo', t: 'select', op: ['Machos', 'Fêmeas', 'Misto', '—'], def: () => '—' },
      { k: 'com_pequenos', l: 'Comedouros pequenos', t: 'num', int: 1, lembrar: 1, def: () => 0 },
      { k: 'com_grandes', l: 'Comedouros grandes', t: 'num', int: 1, lembrar: 1, def: () => 0 },
      obs,
    ],
    validar: (v, reg) => (db.baias.some((b) => b.numero === v.numero && b.id !== reg?.id) ? `Já existe a baia ${v.numero}.` : '')
      || (v.largura < 0.5 || v.comprimento < 0.5 ? 'Largura e fundo precisam ser de pelo menos 0,5 m.' : ''),
    antesSalvar: (v, reg) => {
      // contou de novo os porcos: as mortes passam a ser descontadas a partir de agora
      if (!reg || reg.porcos !== v.porcos) v.contagem_em = new Date().toISOString();
      // trocou de lado: vai para o fim do outro lado
      if (reg && reg.lado !== v.lado) v.ordem = proximaOrdem(v.lado);
    },
    acoes: (b) => [
      { l: '◀ Mover', fn: () => moverBaia(b, -1) },
      { l: 'Mover ▶', fn: () => moverBaia(b, +1) },
      { l: '✝ Morte nesta baia', fn: () => abrirForm('ocorrencias', null, { tipo: 'Morte', quantidade: 1, baia: b.id }) },
    ],
  },
  peixes_mortos: {
    titulo: 'Peixes mortos', campos: [
      { k: 'data', l: 'Data', t: 'date', req: 1, def: hoje },
      { k: 'quantidade', l: 'Quantos', t: 'num', int: 1, req: 1, def: () => 1 },
      { k: 'especie', l: 'Espécie', t: 'text', lembrar: 1, ph: 'Ex.: tilápia' },
      { k: 'tamanho', l: 'Tamanho', t: 'select', op: ['—', 'Pequeno', 'Médio', 'Grande'], def: () => '—' },
      { k: 'causa', l: 'Causa provável', t: 'text', ph: 'Ex.: falta de oxigênio, doença, não sei' },
      obs,
    ],
  },
  medicoes: {
    titulo: 'Medição da água', campos: [
      { k: 'data_hora', l: 'Data e hora', t: 'datetime', req: 1, def: agora },
      { k: 'ph', l: 'pH', t: 'num', casas: 2 },
      { k: 'oxigenio', l: 'Oxigênio (mg/L)', t: 'num', casas: 2 },
      { k: 'amonia', l: 'Amônia (mg/L)', t: 'num', casas: 2 },
      { k: 'temperatura', l: 'Temperatura (°C)', t: 'num' },
      { k: 'transparencia', l: 'Transparência (cm)', t: 'num' },
      obs,
    ],
    validar: (v) => (['ph', 'oxigenio', 'amonia', 'temperatura', 'transparencia'].some((k) => v[k] !== '') ? '' : 'Preencha pelo menos uma medição.'),
  },
  tratador: {
    titulo: 'Programação do tratador', campos: [
      { k: 'data', l: 'Vale a partir de', t: 'date', req: 1, def: hoje },
      { k: 'horarios', l: 'Horários que liga', t: 'horarios', req: 1, lembrar: 1, ph: 'Ex.: 7:00, 11:00, 16:30' },
      { k: 'segundos', l: 'Tempo ligado em cada horário (segundos)', t: 'num', req: 1, lembrar: 1 },
      { k: 'vazao', l: 'Quanto o motor joga por segundo (gramas)', t: 'num', req: 1, lembrar: 1,
        ajuda: 'Para descobrir: ligue o motor 10 segundos com um balde na saída, pese a ração e divida por 10.' },
      { k: 'tipo', l: 'Tipo de ração', t: 'text', lembrar: 1 },
      obs,
    ],
  },
  piscina: {
    titulo: 'Limpeza da piscina', campos: [
      { k: 'data', l: 'Data', t: 'date', req: 1, def: hoje },
      { k: 'servicos', l: 'O que foi feito', t: 'checks', op: SERVICOS_PISCINA },
      { k: 'produtos', l: 'Produtos e quantidades', t: 'area', ph: 'Ex.: 200 g de cloro granulado' },
      { k: 'ph', l: 'pH medido', t: 'num', casas: 2 },
      { k: 'cloro', l: 'Cloro medido (ppm)', t: 'num', casas: 2 },
      obs,
    ],
  },
  trabalhos: {
    titulo: 'Trabalho do dia', campos: [
      { k: 'data', l: 'Data', t: 'date', req: 1, def: hoje },
      { k: 'area', l: 'Área', t: 'select', op: AREAS, lembrar: 1, def: () => AREAS[0] },
      { k: 'descricao', l: 'O que foi feito', t: 'area', req: 1 },
      { k: 'quem', l: 'Quem fez', t: 'text', def: () => db.config.nome },
      { k: 'horas', l: 'Horas trabalhadas', t: 'num' },
      { k: 'gasto', l: 'Gasto (R$)', t: 'num', casas: 2 },
    ],
  },
};

function valorPadrao(col, c) {
  if (c.lembrar) {
    const u = ultimo(col);
    if (u && u[c.k] !== undefined && u[c.k] !== '') return u[c.k];
  }
  if (c.def) return c.def();
  return c.t === 'checks' ? [] : '';
}

function htmlCampo(c, v) {
  const id = `f_${c.k}`;
  const rotulo = `${esc(c.l)}${c.req ? ' <span class="req">*</span>' : ''}`;
  const ph = c.ph ? ` placeholder="${esc(c.ph)}"` : '';
  const req = c.req ? ' required' : '';
  const ajuda = c.ajuda ? `<span class="suave ajuda">${esc(c.ajuda)}</span>` : '';
  if (c.t === 'horarios') {
    const txt = Array.isArray(v) ? v.join(', ') : v;
    return `<label class="campo">${rotulo}<input id="${id}" name="${c.k}" type="text" inputmode="text" autocomplete="off" value="${esc(txt)}"${ph}${req}>${ajuda || '<span class="suave ajuda">Separe por vírgula. Pode escrever 7, 7h, 7:30 ou 7h30.</span>'}</label>`;
  }
  if (ajuda && c.t !== 'select') return htmlCampo({ ...c, ajuda: '' }, v).replace(/<\/label>$/, `${ajuda}</label>`);
  switch (c.t) {
    case 'area':
      return `<label class="campo">${rotulo}<textarea id="${id}" name="${c.k}"${ph}${req}>${esc(v)}</textarea></label>`;
    case 'select': {
      // op: lista de textos, ou de {v, l} (valor guardado ≠ texto mostrado), ou função que devolve isso
      const ops = (typeof c.op === 'function' ? c.op() : c.op).map((o) => (typeof o === 'object' ? o : { v: o, l: o }));
      return `<label class="campo">${rotulo}<select id="${id}" name="${c.k}">${ops.map((o) => `<option value="${esc(o.v)}"${String(o.v) === String(v ?? '') ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>${ajuda}</label>`;
    }
    case 'checks': {
      const marcados = Array.isArray(v) ? v : [];
      return `<fieldset class="campo"><legend>${rotulo}</legend><div class="opcoes">${c.op.map((o) =>
        `<label><input type="checkbox" name="${c.k}" value="${esc(o)}"${marcados.includes(o) ? ' checked' : ''}>${esc(o)}</label>`).join('')}</div></fieldset>`;
    }
    case 'num':
      return `<label class="campo">${rotulo}<input id="${id}" name="${c.k}" type="text" inputmode="${c.int ? 'numeric' : 'decimal'}" autocomplete="off" value="${esc(v === '' || v === null || v === undefined ? '' : String(v).replace('.', ','))}"${ph}${req}></label>`;
    case 'date':
      return `<label class="campo">${rotulo}<input id="${id}" name="${c.k}" type="date" value="${esc(v)}"${req}></label>`;
    case 'datetime':
      return `<label class="campo">${rotulo}<input id="${id}" name="${c.k}" type="datetime-local" value="${esc(v)}"${req}></label>`;
    default:
      return `<label class="campo">${rotulo}<input id="${id}" name="${c.k}" type="text" autocomplete="off" value="${esc(v)}"${ph}${req}></label>`;
  }
}

function lerNumero(txt) {
  const s = String(txt).trim().replace(/\s/g, '');
  if (s === '') return '';
  // aceita "1.234,5", "1234,5", "15.000" (ponto de milhar) e "7.5"
  let normal = s;
  if (s.includes(',')) normal = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) normal = s.replace(/\./g, '');
  const n = Number(normal);
  return Number.isFinite(n) ? n : NaN;
}

/** "7, 11h30; 16:00" → ["07:00", "11:30", "16:00"]. Retorna null se algum não for horário. */
function lerHorarios(txt) {
  const partes = String(txt).split(/[,;\s]+/).filter(Boolean);
  const res = [];
  for (const p of partes) {
    const m = p.toLowerCase().match(/^(\d{1,2})(?:[:h.](\d{2})?)?h?$/);
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2] || 0);
    if (h > 23 || min > 59) return null;
    res.push(`${pad(h)}:${pad(min)}`);
  }
  return [...new Set(res)].sort();
}

/**
 * Abre o formulário de uma coleção.
 * @param {string} col  coleção
 * @param {object} [reg] registro existente (edição)
 * @param {object} [pre] valores pré-preenchidos (novo registro)
 */
function abrirForm(col, reg, pre = {}) {
  const f = FORMS[col];
  const editando = !!reg;
  const campos = f.campos.filter((c) => (editando || !c.edicao || c.k in pre) && !(c.se && !c.se()));
  // valores pré-preenchidos que não são campos (ex.: lado e ordem de uma baia nova)
  const extrasPre = Object.fromEntries(Object.entries(pre).filter(([k]) => !k.startsWith('_') && !campos.some((c) => c.k === k)));
  // botões extras ao editar (ex.: mover baia, registrar morte nesta baia)
  const acoes = editando && f.acoes ? f.acoes(reg) : [];
  const dlg = document.getElementById('dlg');

  dlg.innerHTML = `
    <form novalidate>
      <h2>${editando ? 'Editar' : 'Anotar'}: ${esc(pre._titulo || f.titulo)}</h2>
      ${campos.map((c) => htmlCampo(c, editando ? (reg[c.k] ?? (c.t === 'checks' ? [] : '')) : (c.k in pre ? pre[c.k] : valorPadrao(col, c)))).join('')}
      ${acoes.length ? `<div class="linha-botoes form-acoes">${acoes.map((a, i) => `<button type="button" class="sec pequeno" data-acao="${i}">${a.l}</button>`).join('')}</div>` : ''}
      <div class="form-botoes">
        <button type="button" class="sec" data-f="cancelar">Cancelar</button>
        <button type="submit">Salvar</button>
        ${editando ? '<button type="button" class="perigo" data-f="excluir">Excluir</button>' : ''}
      </div>
    </form>`;

  const form = dlg.querySelector('form');

  form.addEventListener('click', (e) => {
    const iAcao = e.target.closest('[data-acao]')?.dataset.acao;
    if (iAcao !== undefined) {
      dlg.close();
      acoes[Number(iAcao)].fn(reg);
      return;
    }
    const a = e.target.closest('[data-f]')?.dataset.f;
    if (a === 'cancelar') dlg.close();
    if (a === 'excluir' && confirm('Excluir este registro? Não tem como desfazer.')) {
      remover(col, reg.id);
      dlg.close();
      avisar('Excluído');
      render();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.querySelectorAll('.erro').forEach((el) => el.classList.remove('erro'));
    const v = {};
    let problema = '';
    for (const c of campos) {
      if (c.t === 'checks') {
        v[c.k] = [...form.querySelectorAll(`input[name="${c.k}"]:checked`)].map((i) => i.value);
        continue;
      }
      const el = form.elements[c.k];
      let val = el.value.trim();
      if (c.t === 'horarios') {
        const h = lerHorarios(val);
        if (h === null) {
          el.classList.add('erro');
          problema ||= `"${c.l}": não entendi algum horário. Use por exemplo 7:00, 11:30.`;
          continue;
        }
        if (c.req && !h.length) {
          el.classList.add('erro');
          problema ||= `Preencha "${c.l}".`;
        }
        v[c.k] = h;
        continue;
      }
      if (c.t === 'num') {
        val = lerNumero(val);
        if (Number.isNaN(val) || (c.int && val !== '' && !Number.isInteger(val))) {
          el.classList.add('erro');
          problema ||= `"${c.l}" precisa ser um número${c.int ? ' inteiro' : ''}.`;
          continue;
        }
      }
      if (c.req && val === '') {
        el.classList.add('erro');
        problema ||= `Preencha "${c.l}".`;
      }
      v[c.k] = val;
    }
    if (!problema && f.validar) problema = f.validar(v, reg);
    if (problema) {
      avisar(problema);
      form.querySelector('.erro')?.focus();
      return;
    }
    Object.assign(v, extrasPre);
    if (f.antesSalvar) f.antesSalvar(v, reg);
    if (editando) {
      atualizar(col, reg.id, v);
    } else {
      if (f.lote) v.lote_id = loteAtivo()?.id || null;
      inserir(col, v);
    }
    dlg.close();
    avisar('Salvo ✔');
    render();
  });

  dlg.showModal();
  // não abrir o teclado sozinho: foca o formulário, não o primeiro campo
  form.querySelector('h2').setAttribute('tabindex', '-1');
  form.querySelector('h2').focus();
}

/* =====================================================================
   Regras do chiqueiro
   ===================================================================== */

const lotesAtivos = () => db.lotes.filter((l) => !l.data_carregamento).sort((a, b) => b.data_entrada.localeCompare(a.data_entrada));
const loteAtivo = () => lotesAtivos()[0];

function resumoLote(l) {
  const fim = l.data_carregamento || hoje();
  const previsao = somarDias(l.data_entrada, Number(l.dias_previstos) || 0);
  const doLote = (col) => db[col].filter((r) => r.lote_id === l.id);
  const mortes = soma(doLote('ocorrencias').filter((o) => o.tipo === 'Morte'), 'quantidade');
  const racao = doLote('racao');
  const racaoKg = soma(racao, 'kg');
  const vivos = (Number(l.quantidade) || 0) - mortes;
  return {
    dias: difDias(l.data_entrada, fim),
    previsao,
    faltam: difDias(hoje(), previsao),
    mortes,
    vivos,
    racaoKg,
    racaoPorAnimal: vivos > 0 ? racaoKg / vivos : 0,
    ultimaRacao: ordenar(racao)[0],
    ultimaVacina: ordenar(doLote('vacinas'))[0],
  };
}

/* ---------- baias ----------
   Planta: corredor no meio, lado A (em cima) e lado B (embaixo). Cada baia tem número,
   largura (ao longo do corredor) e fundo, em metros; "ordem" diz a posição dentro do lado. */

const ESCALA = 26; // pixels por metro na planta
let modoTamanho = false;

const baiasOrdenadas = () => [...db.baias].sort((a, b) => (Number(a.numero) || 0) - (Number(b.numero) || 0));
const baiasDoLado = (lado) => db.baias.filter((b) => b.lado === lado).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
const proximoNumeroBaia = () => db.baias.reduce((m, b) => Math.max(m, Number(b.numero) || 0), 0) + 1;
const proximaOrdem = (lado) => baiasDoLado(lado).reduce((m, b) => Math.max(m, b.ordem ?? 0), -1) + 1;
const nomeBaia = (id) => { const b = db.baias.find((x) => x.id === id); return b ? `Baia ${b.numero}` : ''; };

function moverBaia(b, dir) {
  const lado = baiasDoLado(b.lado);
  const i = lado.findIndex((x) => x.id === b.id);
  const viz = lado[i + dir];
  if (!viz) { avisar(dir < 0 ? 'Já é a primeira do lado.' : 'Já é a última do lado.'); return; }
  // garante ordens distintas antes de trocar
  lado.forEach((x, k) => { x.ordem = k; });
  [lado[i].ordem, viz.ordem] = [viz.ordem, lado[i].ordem];
  salvar();
  render();
}

const mortesDaBaia = (b, desde) => soma(db.ocorrencias.filter((o) => o.tipo === 'Morte' && o.baia === b.id && (!desde || (o.criado_em || '') > desde)), 'quantidade');

/** Porcos na baia agora: a última contagem menos as mortes registradas depois dela. */
function porcosNaBaia(b) {
  if (!tem(b.porcos)) return null;
  return Number(b.porcos) - mortesDaBaia(b, b.contagem_em);
}

function htmlBaia(b) {
  const vivos = porcosNaBaia(b);
  const loteId = loteAtivo()?.id;
  const mortesLote = soma(db.ocorrencias.filter((o) => o.tipo === 'Morte' && o.baia === b.id && o.lote_id === loteId), 'quantidade');
  const sexo = { Machos: '♂', Fêmeas: '♀', Misto: '♂♀' }[b.sexo] || '';
  const com = juntar(Number(b.com_pequenos) ? `${b.com_pequenos} peq.` : '', Number(b.com_grandes) ? `${b.com_grandes} gr.` : '');
  return `<div class="baia${modoTamanho ? ' ajustando' : ''}" data-editar="baias:${b.id}" data-baia="${b.id}"
      style="width:${b.largura * ESCALA}px;height:${b.comprimento * ESCALA}px" title="Baia ${b.numero}">
    <div class="baia-num">${esc(b.numero)}</div>
    ${vivos !== null ? `<div>🐷 ${fmtNum(vivos, 0)} ${sexo}</div>` : sexo ? `<div>${sexo}</div>` : ''}
    ${com ? `<div>🥣 ${com}</div>` : ''}
    ${mortesLote ? `<div class="baia-morte">✝ ${fmtNum(mortesLote, 0)}</div>` : ''}
    <div class="baia-medida">${fmtNum(b.largura)}×${fmtNum(b.comprimento)} m</div>
    ${modoTamanho ? '<div class="alca alca-l" data-alca="l" aria-label="Arraste para mudar a largura"></div><div class="alca alca-p" data-alca="p" aria-label="Arraste para mudar o fundo"></div>' : ''}
  </div>`;
}

function cartaoBaias() {
  const lado = (l) => `<div class="lado lado-${l.toLowerCase()}">${baiasDoLado(l).map(htmlBaia).join('')}
    <button class="baia-add" data-nova-baia="${l}" aria-label="Adicionar baia no lado de ${l === 'A' ? 'cima' : 'baixo'}">+<br>Baia</button></div>`;
  const comPorcos = db.baias.map(porcosNaBaia).filter((n) => n !== null);
  const total = comPorcos.reduce((t, n) => t + n, 0);
  const pequenos = soma(db.baias, 'com_pequenos');
  const grandes = soma(db.baias, 'com_grandes');
  return `<section class="cartao">
    <h2>🏠 Baias${db.baias.length ? `<button class="pequeno ${modoTamanho ? '' : 'sec '}acao" data-modo-tamanho>${modoTamanho ? '✔ Pronto' : '📐 Ajustar tamanhos'}</button>` : ''}</h2>
    <div class="planta-scroll"><div class="planta">
      ${lado('A')}
      <div class="corredor">corredor</div>
      ${lado('B')}
    </div></div>
    ${db.baias.length ? `<div class="numeros">
      <div><b>${fmtNum(total, 0)}</b><span>porcos nas baias${comPorcos.length < db.baias.length ? ' (falta contar alguma)' : ''}</span></div>
      <div><b>${plural(db.baias.length, 'baia', 'baias')}</b><span>comedouros: ${fmtNum(pequenos, 0)} pequenos, ${fmtNum(grandes, 0)} grandes</span></div>
    </div>` : ''}
    <p class="suave">${modoTamanho
      ? 'Arraste a faixa verde da direita para mudar a largura, e a de fora para mudar o fundo. Os tamanhos andam de 0,5 em 0,5 m.'
      : db.baias.length ? 'Toque numa baia para mudar os porcos, comedouros, número ou posição.' : 'Toque em "+ Baia" de cada lado do corredor para montar o chiqueiro.'}</p>
  </section>`;
}

// arrastar as alças para redimensionar
let arraste = null;
let ignorarClique = false;
document.addEventListener('pointerdown', (e) => {
  const alca = e.target.closest('.alca');
  if (!alca) return;
  e.preventDefault();
  const el = alca.closest('.baia');
  const b = db.baias.find((x) => x.id === el.dataset.baia);
  arraste = { el, b, tipo: alca.dataset.alca, x: e.clientX, y: e.clientY, largura: b.largura, comprimento: b.comprimento };
  alca.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', (e) => {
  if (!arraste) return;
  const a = arraste;
  const passo = (m) => Math.max(0.5, Math.round(m * 2) / 2);
  if (a.tipo === 'l') {
    a.novaLargura = passo(a.largura + (e.clientX - a.x) / ESCALA);
    a.el.style.width = `${a.novaLargura * ESCALA}px`;
  } else {
    const dy = (e.clientY - a.y) / ESCALA;
    a.novoComprimento = passo(a.comprimento + (a.b.lado === 'A' ? -dy : dy));
    a.el.style.height = `${a.novoComprimento * ESCALA}px`;
  }
  a.el.querySelector('.baia-medida').textContent = `${fmtNum(a.novaLargura ?? a.largura)}×${fmtNum(a.novoComprimento ?? a.comprimento)} m`;
});
function fimArraste() {
  if (!arraste) return;
  const a = arraste;
  arraste = null;
  ignorarClique = true;
  setTimeout(() => { ignorarClique = false; }, 50);
  if (a.novaLargura !== undefined || a.novoComprimento !== undefined) {
    atualizar('baias', a.b.id, { largura: a.novaLargura ?? a.largura, comprimento: a.novoComprimento ?? a.comprimento });
  }
  render();
}
document.addEventListener('pointerup', fimArraste);
document.addEventListener('pointercancel', fimArraste);

/** Regulagem em vigor hoje (a mais recente com data até hoje). */
const regulagemAtual = () => ordenar(db.regulagem.filter((r) => r.data <= hoje()))[0];

/** Até quando cada regulagem valeu: a data da próxima (null = ainda vale). */
function fimRegulagem(r) {
  const prox = [...db.regulagem]
    .filter((x) => x.id !== r.id && (x.data > r.data || (x.data === r.data && (x.criado_em || '') > (r.criado_em || ''))))
    .sort((a, b) => a.data.localeCompare(b.data))[0];
  return prox ? prox.data : null;
}

function textoRegulagem() {
  const g = regulagemAtual();
  return g ? `Regulador: <b>${esc(g.posicao)}</b> desde ${fmtData(g.data)} (${haQuanto(g.data)})` : '';
}

function textoFaltam(r) {
  if (r.faltam > 0) return `faltam <b>${plural(r.faltam, 'dia', 'dias')}</b> para carregar`;
  if (r.faltam === 0) return '<b>carregamento previsto para hoje</b>';
  return `<b>passou ${plural(-r.faltam, 'dia', 'dias')}</b> da previsão de carregar`;
}

/* =====================================================================
   Regras do açude
   ===================================================================== */

const tem = (v) => v !== '' && v !== undefined && v !== null;

/** "pH 7,2 · O₂ 5,1 · amônia 0,3" com o que foi medido. */
const resumoMedicao = (m) => juntar(
  tem(m.ph) ? `pH ${fmtNum(m.ph, 2)}` : '',
  tem(m.oxigenio) ? `O₂ ${fmtNum(m.oxigenio, 2)}` : '',
  tem(m.amonia) ? `amônia ${fmtNum(m.amonia, 2)}` : '',
);
const extrasMedicao = (m) => juntar(
  tem(m.temperatura) ? `${fmtNum(m.temperatura)} °C` : '',
  tem(m.transparencia) ? `transparência ${fmtNum(m.transparencia)} cm` : '',
);

function estadoAcude() {
  const meds = ordenar(db.medicoes);
  const ult = meds[0];
  const ultPh = meds.find((m) => tem(m.ph));
  const ultO2 = meds.find((m) => tem(m.oxigenio));
  const ultAmonia = meds.find((m) => tem(m.amonia));
  const { phMin, phMax, o2Min, amoniaMax, diasSemMedir } = db.config;
  const alertas = [];
  if (!ult) {
    alertas.push(['atencao', 'Nenhuma medição anotada ainda.']);
  } else {
    const dias = difDias(ult.data_hora, hoje());
    if (dias > diasSemMedir) alertas.push(['atencao', `Sem medir há ${plural(dias, 'dia', 'dias')}.`]);
  }
  if (ultPh && (ultPh.ph < phMin || ultPh.ph > phMax)) {
    alertas.push(['alerta', `pH ${fmtNum(ultPh.ph, 2)} fora da faixa (${fmtNum(phMin, 2)} a ${fmtNum(phMax, 2)}).`]);
  }
  if (ultO2 && ultO2.oxigenio < o2Min) {
    alertas.push(['alerta', `Oxigênio baixo: ${fmtNum(ultO2.oxigenio, 2)} mg/L (mínimo ${fmtNum(o2Min, 2)}).`]);
  }
  if (ultAmonia && ultAmonia.amonia > amoniaMax) {
    alertas.push(['alerta', `Amônia alta: ${fmtNum(ultAmonia.amonia, 2)} mg/L (máximo ${fmtNum(amoniaMax, 2)}).`]);
  }
  return { ult, ultPh, alertas, meds };
}

/* ---------- tratador automático ----------
   Cada programação vale da sua data até a data da próxima. A ração jogada é calculada:
   kg por vez = segundos × gramas/segundo ÷ 1000; kg por dia = kg por vez × nº de horários. */

function programacoesTratador() {
  const progs = [...db.tratador].sort((a, b) => a.data.localeCompare(b.data) || (a.criado_em || '').localeCompare(b.criado_em || ''));
  const h = hoje();
  const horaAgora = agora().slice(11, 16);
  return progs.map((p, i) => {
    const n = (p.horarios || []).length;
    const kgVez = ((Number(p.segundos) || 0) * (Number(p.vazao) || 0)) / 1000;
    const prox = progs[i + 1];
    const futura = p.data > h;
    const ate = prox && prox.data <= h ? prox.data : null; // fim (exclusivo); null = vale até agora
    let vezes = 0;
    if (!futura) {
      vezes = ate
        ? difDias(p.data, ate) * n
        : difDias(p.data, h) * n + (p.horarios || []).filter((x) => x <= horaAgora).length;
    }
    return { ...p, n, kgVez, kgDia: kgVez * n, futura, ate, atual: !futura && !ate, vezes, kgTotal: vezes * kgVez };
  });
}

const tratadorAtual = () => programacoesTratador().find((p) => p.atual);

function graficoPh(meds) {
  const pts = meds.filter((m) => m.ph !== '' && m.ph !== undefined).slice(0, 30).reverse();
  if (pts.length < 2) return '<p class="suave">O gráfico do pH aparece a partir de 2 medições.</p>';
  const { phMin, phMax } = db.config;
  const W = 300, H = 120, ml = 24, mr = 6, mt = 8, mb = 16;
  const vals = pts.map((p) => p.ph);
  let lo = Math.floor(Math.min(...vals, phMin) - 0.3);
  let hi = Math.ceil(Math.max(...vals, phMax) + 0.3);
  if (hi - lo < 1) hi = lo + 1;
  const x = (i) => ml + (i * (W - ml - mr)) / (pts.length - 1);
  const y = (v) => mt + ((hi - v) * (H - mt - mb)) / (hi - lo);
  const linha = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.ph).toFixed(1)}`).join(' ');
  const pontos = pts.map((p, i) => `<circle class="ponto${p.ph < phMin || p.ph > phMax ? ' fora' : ''}" cx="${x(i).toFixed(1)}" cy="${y(p.ph).toFixed(1)}" r="3"><title>${fmtData(p.data_hora)}: pH ${fmtNum(p.ph, 2)}</title></circle>`).join('');
  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico do pH nas últimas ${pts.length} medições">
    <rect class="faixa" x="${ml}" width="${W - ml - mr}" y="${y(phMax).toFixed(1)}" height="${(y(phMin) - y(phMax)).toFixed(1)}"/>
    <text x="0" y="${y(hi) + 3}">${hi}</text><text x="0" y="${y(lo) + 3}">${lo}</text>
    <text x="${ml}" y="${H - 3}">${fmtData(pts[0].data_hora).slice(0, 5)}</text>
    <text x="${W - mr}" y="${H - 3}" text-anchor="end">${fmtData(pts[pts.length - 1].data_hora).slice(0, 5)}</text>
    <polyline class="linha" points="${linha}"/>${pontos}
  </svg><p class="suave">Faixa verde: pH ideal (${fmtNum(phMin, 2)} a ${fmtNum(phMax, 2)}). Ponto vermelho: fora da faixa.</p>`;
}

/* =====================================================================
   Pedaços de tela
   ===================================================================== */

const expandido = new Set();
const LIMITE = 8;

/** Lista de registros de uma coleção com botão "+ Anotar". */
/** "Total: 30.000 kg" + uma linha por fase. */
function totaisRacao(regs) {
  if (!regs.length) return '';
  const porFase = {};
  regs.forEach((r) => { porFase[r.tipo || 'Sem fase'] = (porFase[r.tipo || 'Sem fase'] || 0) + (Number(r.kg) || 0); });
  const ordem = [...FASES_RACAO, 'Sem fase'];
  const fases = Object.keys(porFase).sort((a, b) => (ordem.indexOf(a) + 1 || 99) - (ordem.indexOf(b) + 1 || 99));
  return `<div class="numeros">
    <div><b>${fmtNum(soma(regs, 'kg'), 0)} kg</b><span>total recebido (${plural(regs.length, 'entrega', 'entregas')})</span></div>
    <div>${fases.map((f) => `<span>${esc(f)}: <b style="display:inline;font-size:1rem">${fmtNum(porFase[f], 0)} kg</b></span>`).join('<br>')}</div>
  </div>`;
}

function secao(titulo, col, itens, linha, { pre, botao = '+ Anotar', topo = '' } = {}) {
  const todos = ordenar(itens);
  const mostrar = expandido.has(col) ? todos : todos.slice(0, LIMITE);
  const preAttr = pre ? ` data-pre='${esc(JSON.stringify(pre))}'` : '';
  return `<section class="cartao">
    <h2>${titulo}<button class="pequeno acao" data-novo="${col}"${preAttr}>${botao}</button></h2>
    ${topo}
    <ul class="lista">
      ${mostrar.length ? mostrar.map((r) => {
        const l = linha(r);
        return `<li data-editar="${col}:${r.id}"><div><div class="p">${l.p}</div>${l.s ? `<div class="s">${l.s}</div>` : ''}</div><div class="d">${l.d ?? fmtData(quando(r))}</div></li>`;
      }).join('') : '<li class="vazio">Nada anotado ainda.</li>'}
    </ul>
    ${todos.length > LIMITE ? `<button class="mais" data-expandir="${col}">${expandido.has(col) ? 'Mostrar menos' : `Ver todos (${todos.length})`}</button>` : ''}
  </section>`;
}

const juntar = (...partes) => partes.filter((p) => p !== '' && p !== undefined && p !== null).join(' · ');
const comObs = (r, ...partes) => juntar(...partes, r.obs ? esc(r.obs) : '');

/* =====================================================================
   Telas
   ===================================================================== */

const TELAS = {
  inicio: { titulo: 'Sítio', render: telaInicio },
  chiqueiro: { titulo: 'Chiqueiro', render: telaChiqueiro },
  acude: { titulo: 'Açude', render: telaAcude },
  piscina: { titulo: 'Piscina', render: telaPiscina },
  trabalho: { titulo: 'Diário de trabalho', render: telaTrabalho },
  mais: { titulo: 'Configurações e backup', render: telaMais },
};

function telaInicio() {
  const l = loteAtivo();
  let chiq;
  if (l) {
    const r = resumoLote(l);
    chiq = `<div class="destaque">${plural(r.dias, 'dia', 'dias')} <small>de lote</small></div>
      <div>${textoFaltam(r)} <span class="suave">(${fmtData(r.previsao)})</span></div>
      <div class="suave">${esc(l.nome)} · ${plural(r.vivos, 'animal', 'animais')}</div>
      ${regulagemAtual() ? `<div class="suave">${textoRegulagem()}</div>` : ''}`;
  } else {
    chiq = '<div class="suave">Nenhum lote ativo. Toque para cadastrar.</div>';
  }

  const a = estadoAcude();
  const acude = (a.ultPh
    ? `<div class="destaque">pH ${fmtNum(a.ultPh.ph, 2)} <small>${haQuanto(a.ultPh.data_hora)}</small></div>`
    : '<div class="suave">Nenhum pH anotado ainda.</div>')
    + (a.ult && (tem(a.ult.oxigenio) || tem(a.ult.amonia)) ? `<div class="suave">${juntar(tem(a.ult.oxigenio) ? `O₂ ${fmtNum(a.ult.oxigenio, 2)} mg/L` : '', tem(a.ult.amonia) ? `amônia ${fmtNum(a.ult.amonia, 2)} mg/L` : '')}</div>` : '')
    + a.alertas.map(([cls, t]) => `<div class="${cls}">${t}</div>`).join('');

  const trat = tratadorAtual();
  const tratTxt = trat ? `<div class="suave">Tratador: ${fmtNum(trat.kgDia, 2)} kg/dia · ${trat.horarios.join(', ')}</div>` : '';

  const p = ultimo('piscina');
  const pisc = p
    ? `<div class="destaque">${plural(difDias(p.data, hoje()), 'dia', 'dias')} <small>desde a última limpeza</small></div><div class="suave">${fmtData(p.data)}${p.servicos?.length ? ' · ' + esc(p.servicos.join(', ')) : ''}</div>`
    : '<div class="suave">Nenhuma limpeza anotada ainda.</div>';

  const trabs = ordenar(db.trabalhos).slice(0, 3);
  const trab = trabs.length
    ? `<ul class="lista">${trabs.map((t) => `<li data-editar="trabalhos:${t.id}"><div><div class="p">${esc(t.descricao)}</div><div class="s">${juntar(esc(t.area), esc(t.quem))}</div></div><div class="d">${fmtData(t.data)}</div></li>`).join('')}</ul>`
    : '<div class="suave">Nenhum trabalho anotado ainda.</div>';

  return `
    <div class="rapidos">
      <button data-novo="medicoes">💧 Medir água</button>
      <button data-novo="racao">🌽 Ração recebida</button>
      <button data-novo="trabalhos">📝 Trabalho do dia</button>
      <button data-novo="piscina">🧽 Limpeza piscina</button>
    </div>
    <a class="cartao" href="#chiqueiro"><h2>🐷 Chiqueiro</h2>${chiq}</a>
    <a class="cartao" href="#acude"><h2>🐟 Açude</h2>${acude}${tratTxt}</a>
    <a class="cartao" href="#piscina"><h2>🏊 Piscina</h2>${pisc}</a>
    <section class="cartao"><h2>🛠️ Últimos trabalhos<a class="acao suave" href="#trabalho">ver todos</a></h2>${trab}</section>
    ${db.config.nome ? '' : '<a class="cartao atencao" href="#mais">Toque aqui e coloque seu nome, para saber quem anotou cada coisa.</a>'}`;
}

function telaChiqueiro() {
  const l = loteAtivo();
  let topo;
  if (l) {
    const r = resumoLote(l);
    topo = `<section class="cartao">
      <h2>${esc(l.nome)}<button class="pequeno sec acao" data-editar="lotes:${l.id}">Editar</button></h2>
      <div class="destaque">${plural(r.dias, 'dia', 'dias')} <small>de lote</small></div>
      <div>${textoFaltam(r)}</div>
      <div class="numeros">
        <div><b>${fmtData(l.data_entrada)}</b><span>entrada</span></div>
        <div><b>${fmtData(r.previsao)}</b><span>previsão de carregar</span></div>
        <div><b>${fmtNum(r.vivos, 0)}</b><span>animais (entraram ${fmtNum(l.quantidade, 0)}${r.mortes ? `, ${fmtNum(r.mortes, 0)} morte${r.mortes > 1 ? 's' : ''}` : ''})</span></div>
        <div><b>${fmtNum(r.racaoKg, 0)} kg</b><span>ração recebida no lote${r.vivos > 0 ? ` (${fmtNum(r.racaoPorAnimal, 1)} kg/animal)` : ''}</span></div>
      </div>
      ${regulagemAtual() ? `<div>${textoRegulagem()}</div>` : ''}
      ${r.ultimaVacina ? `<div class="suave">Última vacina: ${esc(r.ultimaVacina.vacina)} em ${fmtData(r.ultimaVacina.data)}</div>` : ''}
      ${lotesAtivos().length > 1 ? `<div class="atencao">Há ${lotesAtivos().length} lotes sem data de carregamento. Os registros novos vão para o mais recente.</div>` : ''}
      <div class="linha-botoes"><button class="sec" data-encerrar="${l.id}">Carregou (encerrar lote)</button></div>
    </section>`;
  } else {
    topo = `<section class="cartao"><h2>Nenhum lote ativo</h2>
      <p class="suave">Cadastre o lote que entrou para acompanhar os dias, a ração e a previsão de carregar.</p>
      <button data-novo="lotes">+ Novo lote</button></section>`;
  }

  const doLote = (col) => (l ? db[col].filter((r) => r.lote_id === l.id) : db[col].filter((r) => !r.lote_id));
  const rotuloLote = l ? ' (lote atual)' : ' (sem lote)';

  const encerrados = db.lotes.filter((x) => x.data_carregamento);

  return topo
    + cartaoBaias()
    + secao(`🌽 Ração recebida${rotuloLote}`, 'racao', doLote('racao'), (r) => ({
      p: `${fmtNum(r.kg)} kg <span class="suave">· ${esc(r.tipo)}</span>`,
      s: r.obs ? esc(r.obs) : '',
    }), { topo: totaisRacao(doLote('racao')) })
    + secao('🎚️ Regulagem do comedouro', 'regulagem', db.regulagem, (r) => {
      const prox = fimRegulagem(r);
      const fim = prox && prox <= hoje() ? prox : null; // mudança agendada para o futuro não encerra a atual
      const futura = r.data > hoje();
      return {
        p: esc(r.posicao),
        s: comObs(r, esc(r.motivo)),
        d: futura ? `a partir de ${fmtData(r.data)}`
          : fim ? `${fmtData(r.data)} a ${fmtData(somarDias(fim, -1))}<br>${plural(difDias(r.data, fim), 'dia', 'dias')}`
          : `desde ${fmtData(r.data)}<br><b>em uso</b>`,
      };
    }, { botao: '+ Mudar' })
    + secao(`💉 Vacinação${rotuloLote}`, 'vacinas', doLote('vacinas'), (r) => ({
      p: esc(r.vacina),
      s: comObs(r, esc(r.dose), r.animais ? plural(r.animais, 'animal', 'animais') : ''),
    }))
    + secao('🐀 Veneno para rato', 'ratos', db.ratos, (r) => ({
      p: esc(r.local),
      s: comObs(r, esc(r.produto)),
    }))
    + secao(`⚠️ Ocorrências${rotuloLote}`, 'ocorrencias', doLote('ocorrencias'), (r) => ({
      p: `${esc(r.tipo)}${r.quantidade ? ` · ${fmtNum(r.quantidade, 0)}` : ''}${r.baia ? ` <span class="suave">· ${esc(nomeBaia(r.baia))}</span>` : ''}`,
      s: esc(r.descricao),
    }))
    + (l ? `<div class="linha-botoes" style="margin-bottom:12px"><button class="sec" data-novo="lotes">+ Cadastrar outro lote</button></div>` : '')
    + secao('📦 Lotes anteriores', 'lotes', encerrados, (x) => {
      const r = resumoLote(x);
      return {
        p: esc(x.nome),
        s: juntar(`${fmtData(x.data_entrada)} a ${fmtData(x.data_carregamento)}`, plural(r.dias, 'dia', 'dias'), plural(r.vivos, 'animal', 'animais'), `${fmtNum(r.racaoKg, 0)} kg de ração`),
        d: '',
      };
    }, { botao: '+ Lote' });
}

function telaAcude() {
  const a = estadoAcude();
  const u = a.ult;
  const topo = `<section class="cartao">
    <h2>💧 Água do açude<button class="pequeno acao" data-novo="medicoes">+ Medir</button></h2>
    ${a.ultPh ? `<div class="destaque">pH ${fmtNum(a.ultPh.ph, 2)} <small>${haQuanto(a.ultPh.data_hora)}</small></div>` : ''}
    ${u ? `<div class="numeros">
      <div><b>${tem(u.oxigenio) ? fmtNum(u.oxigenio, 2) : '–'}</b><span>oxigênio (mg/L)</span></div>
      <div><b>${tem(u.amonia) ? fmtNum(u.amonia, 2) : '–'}</b><span>amônia (mg/L)</span></div>
    </div><div class="suave">${juntar(`Última medição ${fmtData(u.data_hora)}`, extrasMedicao(u))}</div>` : ''}
    ${a.alertas.map(([cls, t]) => `<div class="${cls}">${t}</div>`).join('') || '<div class="ok">Tudo dentro do esperado.</div>'}
    ${graficoPh(a.meds)}
  </section>`;

  return topo
    + cartaoTratador()
    + secao('📋 Medições', 'medicoes', db.medicoes, (r) => ({
      p: resumoMedicao(r) || 'Medição',
      s: comObs(r, extrasMedicao(r)),
    }), { botao: '+ Medir' })
    + secao('📜 Histórico do tratador', 'tratador', db.tratador, (r) => {
      const p = programacoesTratador().find((x) => x.id === r.id);
      const periodo = p.futura ? `a partir de ${fmtData(p.data)}` : p.ate ? `${fmtData(p.data)} a ${fmtData(somarDias(p.ate, -1))}` : `desde ${fmtData(p.data)}`;
      return {
        p: `${p.n}× ao dia · ${fmtNum(p.kgDia, 2)} kg/dia`,
        s: comObs(r, esc((r.horarios || []).join(', ')), `${fmtNum(r.segundos)} s ligado`, esc(r.tipo)),
        d: `${periodo}${p.futura ? '' : `<br>${fmtNum(p.kgTotal, 1)} kg`}`,
      };
    }, { botao: '+ Mudar' })
    + secao('✝ Peixes mortos', 'peixes_mortos', db.peixes_mortos, (r) => {
      // medição da água do mesmo dia, para ajudar a entender a causa
      const med = ordenar(db.medicoes).find((m) => m.data_hora.slice(0, 10) === r.data);
      return {
        p: `${plural(Number(r.quantidade) || 0, 'peixe', 'peixes')}${r.especie ? ` · ${esc(r.especie)}` : ''}${r.tamanho && r.tamanho !== '—' ? ` (${esc(r.tamanho.toLowerCase())})` : ''}`,
        s: juntar(r.causa ? esc(r.causa) : '', r.obs ? esc(r.obs) : '', med ? `água no dia: ${resumoMedicao(med)}` : ''),
      };
    }, { topo: totaisPeixesMortos() });
}

function totaisPeixesMortos() {
  if (!db.peixes_mortos.length) return '';
  const mes = hoje().slice(0, 7);
  const doMes = db.peixes_mortos.filter((r) => r.data.startsWith(mes));
  return `<div class="numeros">
    <div><b>${fmtNum(soma(doMes, 'quantidade'), 0)}</b><span>este mês</span></div>
    <div><b>${fmtNum(soma(db.peixes_mortos, 'quantidade'), 0)}</b><span>no total</span></div>
  </div>`;
}

function cartaoTratador() {
  const t = tratadorAtual();
  const futura = programacoesTratador().find((p) => p.futura);
  if (!t) {
    return `<section class="cartao"><h2>⏲️ Tratador automático</h2>
      <p class="suave">Anote como o tratador está programado (horários e tempo ligado). O app calcula quanta ração foi jogada até a programação mudar.</p>
      <button data-novo="tratador">Anotar programação</button>
      ${futura ? `<div class="atencao">Programação marcada para começar em ${fmtData(futura.data)}.</div>` : ''}</section>`;
  }
  return `<section class="cartao">
    <h2>⏲️ Tratador automático<button class="pequeno acao" data-novo="tratador">Mudar</button></h2>
    <div class="destaque">${fmtNum(t.kgDia, 2)} kg <small>por dia</small></div>
    <div><b>${t.horarios.join(' · ')}</b></div>
    <div class="numeros">
      <div><b>${fmtNum(t.kgVez * 1000, 0)} g</b><span>por vez (${fmtNum(t.segundos)} s × ${fmtNum(t.vazao)} g/s)</span></div>
      <div><b>${fmtNum(t.kgTotal, 1)} kg</b><span>jogados desde ${fmtData(t.data)}</span></div>
    </div>
    ${t.tipo ? `<div class="suave">Ração: ${esc(t.tipo)}</div>` : ''}
    ${futura ? `<div class="atencao">Nova programação começa em ${fmtData(futura.data)}.</div>` : ''}
  </section>`;
}

function telaPiscina() {
  const p = ultimo('piscina');
  const topo = `<section class="cartao">
    <h2>🏊 Piscina<button class="pequeno acao" data-novo="piscina">+ Limpeza</button></h2>
    ${p ? `<div class="destaque">${plural(difDias(p.data, hoje()), 'dia', 'dias')} <small>desde a última limpeza</small></div><div class="suave">${fmtData(p.data)}</div>`
    : '<div class="suave">Nenhuma limpeza anotada ainda.</div>'}
  </section>`;
  return topo + secao('🧽 Limpezas', 'piscina', db.piscina, (r) => ({
    p: r.servicos?.length ? esc(r.servicos.join(', ')) : 'Limpeza',
    s: comObs(r, esc(r.produtos),
      r.ph !== '' && r.ph !== undefined ? `pH ${fmtNum(r.ph, 2)}` : '',
      r.cloro !== '' && r.cloro !== undefined ? `cloro ${fmtNum(r.cloro, 2)} ppm` : ''),
  }), { botao: '+ Limpeza' });
}

let filtroArea = '';

function telaTrabalho() {
  const mes = hoje().slice(0, 7);
  const lista = db.trabalhos.filter((t) => !filtroArea || t.area === filtroArea);
  const doMes = lista.filter((t) => t.data.startsWith(mes));
  return `<div class="filtro">
      <select id="filtro-area" aria-label="Filtrar por área">
        <option value="">Todas as áreas</option>
        ${AREAS.map((a) => `<option${a === filtroArea ? ' selected' : ''}>${a}</option>`).join('')}
      </select>
    </div>
    <section class="cartao"><h2>Este mês${filtroArea ? ` · ${esc(filtroArea)}` : ''}</h2>
      <div class="numeros">
        <div><b>${doMes.length}</b><span>trabalhos anotados</span></div>
        <div><b>${fmtNum(soma(doMes, 'horas'))} h</b><span>trabalhadas</span></div>
        <div><b>R$ ${fmtNum(soma(doMes, 'gasto'), 2)}</b><span>de gastos</span></div>
      </div>
    </section>`
    + secao('📝 Trabalhos', 'trabalhos', lista, (r) => ({
      p: esc(r.descricao),
      s: juntar(esc(r.area), esc(r.quem), r.horas ? `${fmtNum(r.horas)} h` : '', r.gasto ? `R$ ${fmtNum(r.gasto, 2)}` : ''),
    }), { pre: filtroArea ? { area: filtroArea } : undefined });
}

function telaMais() {
  const c = db.config;
  const total = COLECOES.reduce((t, k) => t + db[k].length, 0);
  return `<section class="cartao"><h2>👤 Quem está usando este celular</h2>
      <label class="campo">Seu nome<input id="cfg-nome" value="${esc(c.nome)}" autocomplete="name" placeholder="Ex.: Djeison"></label>
    </section>
    <section class="cartao"><h2>⚙️ Ajustes</h2>
      <label class="campo">Dias previstos de lote (padrão)<input id="cfg-diasLote" inputmode="numeric" value="${c.diasLote}"></label>
      <label class="campo">pH ideal mínimo<input id="cfg-phMin" inputmode="decimal" value="${String(c.phMin).replace('.', ',')}"></label>
      <label class="campo">pH ideal máximo<input id="cfg-phMax" inputmode="decimal" value="${String(c.phMax).replace('.', ',')}"></label>
      <label class="campo">Oxigênio mínimo (mg/L)<input id="cfg-o2Min" inputmode="decimal" value="${String(c.o2Min).replace('.', ',')}"></label>
      <label class="campo">Amônia máxima (mg/L)<input id="cfg-amoniaMax" inputmode="decimal" value="${String(c.amoniaMax).replace('.', ',')}"></label>
      <label class="campo">Avisar se ficar mais de quantos dias sem medir o açude<input id="cfg-diasSemMedir" inputmode="numeric" value="${c.diasSemMedir}"></label>
      <button data-salvar-config>Salvar ajustes</button>
    </section>
    <section class="cartao"><h2>💾 Backup</h2>
      <p class="suave">Os dados ficam guardados <b>só neste celular</b> (${plural(total, 'registro', 'registros')}). Faça backup de vez em quando e guarde o arquivo no Drive ou mande no WhatsApp.</p>
      <div class="linha-botoes">
        <button data-backup>Baixar backup</button>
        <button class="sec" data-restaurar>Restaurar backup</button>
      </div>
      <input type="file" id="arq-backup" accept="application/json,.json" hidden>
      <h2 style="margin-top:16px">📊 Planilha (CSV)</h2>
      <div class="filtro">
        <select id="csv-col">${COLECOES.map((k) => `<option value="${k}">${esc(FORMS[k].titulo)} (${db[k].length})</option>`).join('')}</select>
        <button class="sec" data-csv>Baixar</button>
      </div>
    </section>
    <p class="suave" style="text-align:center">Sítio app · versão ${VERSAO}</p>`;
}

/* =====================================================================
   Backup e CSV
   ===================================================================== */

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function baixarBackup() {
  const dados = { app: 'sitio-app', versao: VERSAO, exportado_em: new Date().toISOString(), ...db };
  baixar(`sitio-backup-${hoje()}.json`, JSON.stringify(dados, null, 2), 'application/json');
  avisar('Backup baixado');
}

function restaurarBackup(arquivo) {
  const leitor = new FileReader();
  leitor.onload = () => {
    let dados;
    try { dados = JSON.parse(leitor.result); } catch { avisar('Arquivo inválido.'); return; }
    if (dados.app !== 'sitio-app') { avisar('Esse arquivo não é um backup do Sítio app.'); return; }
    const novo = normalizar(dados);
    const total = COLECOES.reduce((t, k) => t + novo[k].length, 0);
    if (!confirm(`Restaurar backup de ${fmtData((dados.exportado_em || '').slice(0, 10))} com ${total} registros?\n\nIsso SUBSTITUI tudo o que está neste celular agora.`)) return;
    db = novo;
    salvar();
    avisar('Backup restaurado');
    render();
  };
  leitor.readAsText(arquivo);
}

function baixarCsv(col) {
  const regs = ordenar(db[col]);
  const campos = FORMS[col].campos.map((c) => c.k);
  const extras = ['criado_por', 'criado_em'];
  if (FORMS[col].lote) extras.unshift('lote');
  const cab = [...FORMS[col].campos.map((c) => c.l), ...extras];
  const nomeLote = (id) => db.lotes.find((l) => l.id === id)?.nome || '';
  const valor = (r, k) => (k === 'baia' ? nomeBaia(r[k]) : r[k]);
  const cel = (v) => {
    if (Array.isArray(v)) v = v.join(', ');
    if (typeof v === 'number') v = String(v).replace('.', ',');
    const s = String(v ?? '');
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const linhas = regs.map((r) => [...campos.map((k) => valor(r, k)), ...extras.map((k) => (k === 'lote' ? nomeLote(r.lote_id) : r[k]))].map(cel).join(';'));
  // BOM + ";" para o Excel em português abrir certinho
  baixar(`sitio-${col}-${hoje()}.csv`, '﻿' + [cab.map(cel).join(';'), ...linhas].join('\r\n'), 'text/csv');
}

function salvarConfig() {
  const n = (id) => lerNumero(document.getElementById(id).value);
  const novo = {
    nome: document.getElementById('cfg-nome').value.trim(),
    diasLote: n('cfg-diasLote'),
    phMin: n('cfg-phMin'),
    phMax: n('cfg-phMax'),
    o2Min: n('cfg-o2Min'),
    amoniaMax: n('cfg-amoniaMax'),
    diasSemMedir: n('cfg-diasSemMedir'),
  };
  if (Object.entries(novo).filter(([k]) => k !== 'nome').map(([, v]) => v).some((v) => v === '' || Number.isNaN(v))) {
    avisar('Confira os números dos ajustes.');
    return;
  }
  if (novo.phMin >= novo.phMax) { avisar('O pH mínimo tem que ser menor que o máximo.'); return; }
  db.config = { ...db.config, ...novo };
  salvar();
  avisar('Ajustes salvos');
}

/* =====================================================================
   Navegação e eventos
   ===================================================================== */

let avisoTimer;
function avisar(txt) {
  const el = document.getElementById('aviso');
  el.textContent = txt;
  el.classList.add('on');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

const telaAtual = () => (TELAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio');

function render() {
  const nome = telaAtual();
  const t = TELAS[nome];
  document.getElementById('titulo').textContent = t.titulo;
  document.getElementById('tela').innerHTML = t.render();
  document.querySelectorAll('.abas a').forEach((a) => a.classList.toggle('ativa', a.dataset.aba === nome));
}

document.addEventListener('click', (e) => {
  if (ignorarClique || e.target.closest('.alca')) return; // terminou de arrastar uma alça
  const el = e.target.closest('[data-novo],[data-editar],[data-expandir],[data-encerrar],[data-backup],[data-restaurar],[data-csv],[data-salvar-config],[data-nova-baia],[data-modo-tamanho]');
  if (!el) return;
  const d = el.dataset;

  if (d.novaBaia) {
    abrirForm('baias', null, { lado: d.novaBaia, ordem: proximaOrdem(d.novaBaia) });
    return;
  }
  if ('modoTamanho' in d) {
    modoTamanho = !modoTamanho;
    render();
    return;
  }

  if (d.novo) {
    e.preventDefault();
    e.stopPropagation();
    abrirForm(d.novo, null, d.pre ? JSON.parse(d.pre) : {});
  } else if (d.editar) {
    e.preventDefault();
    const [col, id] = d.editar.split(':');
    const reg = db[col].find((r) => r.id === id);
    if (reg) abrirForm(col, reg);
  } else if (d.expandir) {
    expandido.has(d.expandir) ? expandido.delete(d.expandir) : expandido.add(d.expandir);
    render();
  } else if (d.encerrar) {
    const lote = db.lotes.find((l) => l.id === d.encerrar);
    abrirForm('lotes', { ...lote, data_carregamento: lote.data_carregamento || hoje() });
  } else if ('backup' in d) {
    baixarBackup();
  } else if ('restaurar' in d) {
    document.getElementById('arq-backup').click();
  } else if ('csv' in d) {
    baixarCsv(document.getElementById('csv-col').value);
  } else if ('salvarConfig' in d) {
    salvarConfig();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'filtro-area') { filtroArea = e.target.value; render(); }
  if (e.target.id === 'arq-backup' && e.target.files[0]) restaurarBackup(e.target.files[0]);
});

// fechar o formulário tocando fora dele
document.getElementById('dlg').addEventListener('click', (e) => { if (e.target.id === 'dlg') e.target.close(); });

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

// outro aparelho/aba mudou os dados (ex.: duas abas abertas)
window.addEventListener('storage', (e) => { if (e.key === CHAVE) { db = carregar(); render(); } });

// ao voltar para o app num outro dia, "dias de lote" etc. precisam recalcular
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.getElementById('dlg').open) render(); });

render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
// pede ao navegador para não apagar os dados quando faltar espaço
navigator.storage?.persist?.().catch(() => {});
