/* Guía Práctica de Lógica · código común: menú, verificación, arrastrar y soltar, fórmulas. */
(function () {
  'use strict';
  const ROOT = new URL('../', document.currentScript.src).href;
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();

  /* ---------------- Fórmulas ---------------- */
  // Jerarquía de la guía (de la que une más fuerte a la que une menos): ¬, ∧, ∨, ≠, →, ↔
  const OPS = { '∧': 5, '∨': 4, '≠': 3, '→': 2, '↔': 1 };
  const symbol = c => ({ 'ꓥ': '∧', '˄': '∧', '^': '∧', 'V': '∨', 'v': '∨' })[c] || c;
  function tokens(s) { return Array.from(String(s).replace(/\s+/g, '')).map(symbol); }

  // Analiza una lista de símbolos. Cada nodo recuerda la posición (i) de su operador o variable.
  function parse(list) {
    const t = list.map(symbol); let pos = 0;
    const close = { '(': ')', '[': ']', '{': '}' };
    function primary() {
      const c = t[pos];
      if (c === '¬') { const i = pos++; return { op: '¬', i, args: [primary()] }; }
      if (close[c]) { pos++; const n = expr(0); if (t[pos] !== close[c]) throw new Error('agrupación'); pos++; return n; }
      if (/^[a-uw-z]$/.test(c || '')) return { v: c, i: pos++ };
      throw new Error('símbolo inesperado');
    }
    function expr(min) {
      let left = primary();
      while (OPS[t[pos]] && OPS[t[pos]] >= min) {
        const op = t[pos], i = pos++;
        left = { op, i, args: [left, expr(OPS[op] + 1)] };
      }
      return left;
    }
    const tree = expr(0);
    if (pos !== t.length) throw new Error('fórmula incompleta');
    return tree;
  }
  // Forma canónica: ignora paréntesis redundantes y el orden en operadores conmutativos.
  function canon(n) {
    if (n.v) return n.v;
    if (n.op === '¬') return '¬' + canon(n.args[0]);
    if (n.op === '→') return '(' + canon(n.args[0]) + '→' + canon(n.args[1]) + ')';
    let args = n.args;
    if (n.op === '∧' || n.op === '∨') {          // además son asociativos
      const flat = [];
      (function walk(x) { x.op === n.op ? x.args.forEach(walk) : flat.push(x); })(n);
      args = flat;
    }
    return '(' + args.map(canon).sort().join(n.op) + ')';
  }
  function sameFormula(answer, correct) {
    const a = tokens(answer), b = tokens(correct);
    if (a.join('') === b.join('')) return true;
    try { return canon(parse(a)) === canon(parse(b)); } catch (e) { return false; }
  }
  function evaluate(n, values) {
    if (n.v) return values[n.v];
    const a = evaluate(n.args[0], values);
    if (n.op === '¬') return !a;
    const b = evaluate(n.args[1], values);
    return { '∧': a && b, '∨': a || b, '≠': a !== b, '→': !a || b, '↔': a === b }[n.op];
  }

  /* ---------------- Marcas y verificación ---------------- */
  const clearMark = node => { if (node) { node.classList.remove('g-ok', 'g-bad', 'g-miss'); node.removeAttribute('data-estado'); const b = node.querySelector(':scope > .g-badge'); if (b) b.remove(); } };
  function mark(node, state) {
    clearMark(node);
    if (!state) return;
    node.classList.add('g-' + state);
    node.dataset.estado = state;
    const label = { ok: '✓ Correcto', bad: '✗ Incorrecto', miss: '• Sin responder' }[state];
    const compact = node.matches('td, th, .g-compact');
    const badge = el('span', 'g-badge' + (compact ? ' g-badge-mini' : ''), compact ? label.charAt(0) : label);
    badge.setAttribute('aria-label', label.slice(2));
    badge.title = label.slice(2);
    node.appendChild(badge);
  }

  /*
   * quiz({ button, items, message, onSuccess, hint })
   * item = { box, state(): 'ok'|'bad'|'miss'|null, reset(), watch: [elementos] , pending?: bool }
   */
  function quiz(cfg) {
    const button = typeof cfg.button === 'string' ? document.querySelector(cfg.button) : cfg.button;
    const items = cfg.items;
    const bar = el('div', 'g-actions');
    button.parentNode.insertBefore(bar, button);
    const retry = el('button', 'g-btn g-btn-sec', 'Reintentar');
    retry.type = 'button'; retry.hidden = true; retry.title = 'Borra solo las respuestas incorrectas';
    const clear = el('button', 'g-btn g-btn-link', 'Borrar todo');
    clear.type = 'button';
    const out = cfg.message ? document.querySelector(cfg.message) : el('p');
    out.className = 'g-result'; out.setAttribute('role', 'status'); out.textContent = '';
    button.type = 'button'; button.removeAttribute('onclick'); button.classList.add('g-btn');
    button.textContent = 'Verificar respuestas';
    bar.append(button, retry, clear);
    bar.after(out);

    const say = (text, kind) => { out.textContent = text; out.dataset.kind = kind || ''; };
    function touched(item) { mark(item.box, null); say(''); retry.hidden = !items.some(i => i.box.dataset.estado === 'bad'); }
    items.forEach(item => (item.watch || []).forEach(w => ['input', 'change', 'g-change'].forEach(ev => w.addEventListener(ev, () => touched(item)))));

    button.addEventListener('click', () => {
      items.forEach(i => mark(i.box, null));
      if (items.every(i => i.isEmpty())) { say('Responde al menos un reactivo antes de verificar.', 'warn'); retry.hidden = true; return; }
      let ok = 0, bad = 0, miss = 0, missing = 0;
      items.forEach(i => {
        const s = i.state();
        mark(i.box, s);
        if (s === 'ok') ok++; else if (s === 'bad') bad++; else if (s === 'miss') miss++;
        if (i.pending && i.pending()) missing++;
      });
      retry.hidden = !bad;
      if (!bad && !miss && !missing) {
        say('¡Muy bien! Todas las respuestas son correctas.', 'ok');
        if (cfg.onSuccess) cfg.onSuccess();
      } else {
        const parts = [];
        if (ok) parts.push(ok + (ok === 1 ? ' correcta' : ' correctas'));
        if (bad) parts.push(bad + (bad === 1 ? ' incorrecta' : ' incorrectas'));
        if (miss) parts.push(miss + ' sin responder');
        if (missing) parts.push('falta' + (missing === 1 ? '' : 'n') + ' ' + missing + (missing === 1 ? ' opción por marcar' : ' opciones por marcar'));
        say(parts.join(' · ') + '. Corrige y vuelve a verificar.', 'bad');
      }
    });
    retry.addEventListener('click', () => {
      items.filter(i => i.box.dataset.estado === 'bad').forEach(i => { i.reset(); mark(i.box, null); });
      retry.hidden = true; say('Se borraron solo las respuestas incorrectas. Inténtalo de nuevo.', 'warn');
    });
    clear.addEventListener('click', () => { items.forEach(i => { i.reset(); mark(i.box, null); }); retry.hidden = true; say(''); });
  }

  // Envuelve un control para poder ponerle una marca visible junto a él.
  function wrap(node, cls) { const w = el('span', 'g-field ' + (cls || '')); node.parentNode.insertBefore(w, node); w.appendChild(node); return w; }
  const norm = v => String(v).trim().toUpperCase();

  // Campos de texto o listas. answers[i] === '' significa que debe quedar vacío.
  function fields(nodes, answers, opts) {
    const list = Array.from(nodes); const o = opts || {};
    const blank = n => n.tagName === 'SELECT' ? n.options[0].value : '';
    const isEmpty = n => n.value.trim() === '' || (n.tagName === 'SELECT' && n.value === blank(n));
    return list.map((n, k) => {
      if (n.tagName === 'INPUT') { n.setAttribute('autocomplete', 'off'); n.setAttribute('autocorrect', 'off'); n.setAttribute('spellcheck', 'false');
        if (/^\d*$/.test(answers.join(''))) n.inputMode = 'numeric'; else n.setAttribute('autocapitalize', o.upper ? 'characters' : 'none'); }
      const accepted = [].concat(answers[k]).map(norm);
      return {
        box: n.closest('td') || wrap(n, o.mini ? 'g-compact' : ''), watch: [n],
        isEmpty: () => isEmpty(n),
        state: () => isEmpty(n) ? (accepted.includes('') ? 'ok' : 'miss') : (accepted.includes(norm(n.value)) ? 'ok' : 'bad'),
        reset: () => { n.value = blank(n); }
      };
    });
  }
  // Casillas: se marcan las elegidas; las correctas que falten solo se cuentan.
  function checks(nodes, correct) {
    return Array.from(nodes).map((n, k) => ({
      box: n.closest('label') || wrap(n), watch: [n],
      isEmpty: () => !n.checked,
      state: () => n.checked ? (correct[k] ? 'ok' : 'bad') : null,
      pending: () => correct[k] && !n.checked,
      reset: () => { n.checked = false; }
    }));
  }
  // Opciones tipo radio: un reactivo por fila.
  function radios(names, answers) {
    return names.map((name, k) => {
      const list = $$('input[name="' + name + '"]'); const picked = () => list.find(r => r.checked);
      list.forEach(r => r.setAttribute('aria-label', r.value));
      const row = list[0].closest('tr');
      const box = row ? row.cells[0] : list[0].closest('fieldset, div');
      return { box, watch: list, isEmpty: () => !picked(),
        state: () => picked() ? (picked().value === answers[k] ? 'ok' : 'bad') : 'miss',
        reset: () => list.forEach(r => { r.checked = false; }) };
    });
  }

  /* ---------------- Arrastrar, soltar y tocar ---------------- */
  /*
   * dnd({ bank: [contenedores], sources: 'selector', zones: [elementos], multi: bool, unique: bool })
   * Las fichas del banco se copian. Cada casilla es independiente: nunca se altera otra.
   */
  function dnd(cfg) {
    const zones = Array.from(cfg.zones);
    const sources = Array.from(cfg.sources);
    let selected = null, drag = null;
    const tray = el('div', 'g-tray'); tray.hidden = true;
    const trayText = el('span'); const del = el('button', 'g-btn g-btn-sec', 'Quitar'); const cancel = el('button', 'g-btn g-btn-link', 'Cancelar');
    del.type = cancel.type = 'button'; tray.append(trayText, del, cancel); document.body.appendChild(tray);

    const textOf = c => c.dataset.value;
    const values = z => $$(':scope > .g-chip', z).map(textOf);
    const changed = z => { z.dispatchEvent(new Event('g-change')); };

    function select(chip) {
      if (selected) selected.classList.remove('g-selected');
      selected = chip === selected ? null : chip;
      tray.hidden = !selected;
      document.body.classList.toggle('g-picking', !!selected);
      if (selected) {
        selected.classList.add('g-selected');
        const placed = zones.includes(selected.parentNode);
        trayText.textContent = 'Elegiste «' + textOf(selected) + '». Toca ' + (placed ? 'otra casilla para moverlo.' : 'la casilla donde va.');
        del.hidden = !placed;
      }
    }
    const deselect = () => { if (selected) select(selected); };
    cancel.addEventListener('click', deselect);
    del.addEventListener('click', () => { const chip = selected, z = chip.parentNode; deselect(); chip.remove(); changed(z); });

    function makeChip(value) {
      const c = el('div', 'g-chip g-placed', value); c.dataset.value = value; prepare(c); return c;
    }
    function place(chip, zone, before) {
      const from = zones.includes(chip.parentNode) ? chip.parentNode : null;
      if (cfg.unique && from !== zone && values(zone).includes(textOf(chip))) return;
      const moving = from ? chip : makeChip(textOf(chip));
      clearMark(zone);
      if (!cfg.multi) $$(':scope > .g-chip', zone).filter(c => c !== moving).forEach(c => c.remove());
      zone.insertBefore(moving, before && before.parentNode === zone ? before : null);
      if (from && from !== zone) changed(from);
      changed(zone);
    }
    function prepare(chip) {
      chip.tabIndex = 0; chip.setAttribute('role', 'button'); chip.removeAttribute('draggable');
      chip.addEventListener('pointerdown', down);
      // Los toques se atienden en "pointerup" (algunos navegadores omiten el "click" tras arrastrar).
      // "click" solo se usa para lectores de pantalla y activaciones sin puntero (detail = 0).
      chip.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) activate(chip); });
      chip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); activate(chip); } });
    }
    function activate(chip, x) {
      const zone = zones.includes(chip.parentNode) ? chip.parentNode : null;
      if (selected && selected !== chip && zone) {
        // Mitad izquierda: antes de la ficha; mitad derecha: después.
        const s = selected, r = chip.getBoundingClientRect(), after = x >= r.left + r.width / 2;
        deselect(); place(s, zone, after ? chip.nextElementSibling : chip);
      } else select(chip);
    }
    function down(e) {
      if (e.button > 0) return;
      const chip = e.currentTarget;
      drag = { chip, id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, ghost: null };
      chip.setPointerCapture(e.pointerId);
      chip.addEventListener('pointermove', move); chip.addEventListener('pointerup', up); chip.addEventListener('pointercancel', abort);
    }
    const zoneAt = (x, y) => { const n = document.elementFromPoint(x, y); return n && zones.find(z => z.contains(n)); };
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.lx = e.clientX; drag.ly = e.clientY;
      if (!drag.ghost) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        deselect();
        drag.ghost = el('div', 'g-chip g-ghost', textOf(drag.chip));
        document.body.appendChild(drag.ghost);
        drag.chip.classList.add('g-dragging');
        drag.timer = setInterval(autoscroll, 16);
      }
      e.preventDefault();
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      hover(zoneAt(e.clientX, e.clientY));
    }
    function autoscroll() {
      if (!drag) return;
      const edge = 70, h = window.innerHeight;
      const step = drag.ly < edge ? -12 : drag.ly > h - edge ? 12 : 0;
      // No desplazar mientras el dedo está sobre el propio banco de fichas.
      const onBank = document.elementFromPoint(drag.lx, drag.ly)?.closest('.g-bank');
      if (step && !onBank) { window.scrollBy(0, step); hover(zoneAt(drag.lx, drag.ly)); }
    }
    const hover = zone => zones.forEach(z => z.classList.toggle('g-over', z === zone));
    function end() {
      if (!drag) return;
      clearInterval(drag.timer);
      if (drag.ghost) drag.ghost.remove();
      drag.chip.classList.remove('g-dragging');
      drag.chip.removeEventListener('pointermove', move); drag.chip.removeEventListener('pointerup', up); drag.chip.removeEventListener('pointercancel', abort);
      hover(null); drag = null;
    }
    const abort = () => end();     // si el sistema cancela el gesto, no se cambia nada
    function up(e) {
      if (!drag) return;
      const { chip, ghost } = drag; end();
      if (!ghost) { activate(chip, e.clientX); return; }   // fue un toque
      const zone = zoneAt(e.clientX, e.clientY);
      if (zone) {
        const before = $$(':scope > .g-chip', zone).find(c => { if (c === chip) return false; const r = c.getBoundingClientRect(); return e.clientY < r.top || (e.clientY < r.bottom && e.clientX < r.left + r.width / 2); });
        place(chip, zone, before);
      } else if (zones.includes(chip.parentNode)) {
        // Soltar fuera de toda casilla quita la ficha; soltarla en el banco también.
        const z = chip.parentNode; chip.remove(); changed(z);
      }
    }

    sources.forEach(s => { s.dataset.value = s.textContent.trim(); s.classList.add('g-chip'); prepare(s); });
    (cfg.bank || []).forEach(b => b.classList.add('g-bank'));
    zones.forEach(z => {
      z.classList.add('g-zone'); z.tabIndex = 0; z.setAttribute('aria-label', 'Casilla de respuesta');
      const go = () => { if (selected) { const s = selected; deselect(); place(s, z); } };
      let start = null;
      const onChip = e => e.target !== z && e.target.closest('.g-chip');
      z.addEventListener('pointerdown', e => { start = onChip(e) ? null : { x: e.clientX, y: e.clientY }; });
      z.addEventListener('pointercancel', () => { start = null; });
      z.addEventListener('pointerup', e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) go(); start = null; });
      z.addEventListener('click', e => { if (e.detail === 0) go(); });
      z.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === z) go(); });
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') deselect(); });

    const clearZone = z => { if (selected && selected.parentNode === z) deselect(); $$(':scope > .g-chip', z).forEach(c => c.remove()); changed(z); };
    // Convierte las casillas en reactivos para quiz().
    function items(isCorrect) {
      return zones.map((z, k) => ({
        box: z, watch: [z],
        isEmpty: () => !values(z).length,
        state: () => !values(z).length ? 'miss' : (isCorrect(values(z), z, k) ? 'ok' : 'bad'),
        reset: () => clearZone(z)
      }));
    }
    return { items, values };
  }

  /* ---------------- Menú general ---------------- */
  const P = 'Paginas/', E = 'Ejercicios hojas/', T = 'Tablas/', EL = E + 'Elaboracion/', IV = EL + 'Ejercicio_ElaboracionTablasdeVerdad-IV/';
  const ex = (label, path) => [label, E + path];
  const ivName = ['1Ejercicio_ElaboracionTablasdeVerdad-IV/Ejercicio_ElaboracionTablasdeVerdad-IV', '2Ejercicio_ElaboracionTablasdeVerdad-V_T-II/Ejercicio_ElaboracionTablasdeVerdad_V_T-II', '3Ejercicio_ElaboracionTablasdeVerdad-VI_T-III/3Ejercicio_ElaboracionTablasdeVerdad-VI_T-III', '4Ejercicio_ElaboracionTablasdeVerdad-VII_T-IV/4Ejercicio_ElaboracionTablasdeVerdad-VII_T-IV', '5Ejercicio_ElaboracionTablasdeVerdad-VIII_T-V/5Ejercicio_ElaboracionTablasdeVerdad-VIII_T-V', '6Ejercicio_ElaboracionTablasdeVerdad-IX_T-VI/6Ejercicio_ElaboracionTablasdeVerdad-IX_T-VI', '7Ejercicio_ElaboracionTablasdeVerdad-X_T-VII/7Ejercicio_ElaboracionTablasdeVerdad-X_T-VII', '8Ejercicio_ElaboracionTablasdeVerdad-XI_T-VIII/8Ejercicio_ElaboracionTablasdeVerdad-XI_T-VIII', '9Ejercicio_ElaboracionTablasdeVerdad-XI_T-IX/9Ejercicio_ElaboracionTablasdeVerdad-XI_T-IX', '10Ejercicio_ElaboracionTablasdeVerdad-XI_T-X/10Ejercicio_ElaboracionTablasdeVerdad-XI_T-X', '11Ejercicio_ElaboraTVerdad_T-XI.html/11Ejercicio_ElaboraTVerdad_T-XI', '12Ejercicio_ElaboraTVerdad_T-XII.html/12Ejercicio_ElaboraTVerdad_T-XII', '13Ejercicio_ElaboraTVerdad_T-XIII/13Ejercicio_ElaboraTVerdad_T-XIII', '14Ejercicio_ElaboraTVerdad_T-XIV/14Ejercicio_ElaboraTVerdad_T-XIV'];
  const p22 = n => 'Pagina 22/Ejercicios_p22-' + n + '_Simbolización_Conj-DisyuncExcl_DisIncluyente/Ejercicios_p22-' + n + '_Simbolización_Conj-DisyuncExcl_DisIncluyente.html';
  const p24 = n => 'Pagina 24/Ejercicios_p24_JerarquíaDeOperadoresYSignosdeAgrupación' + n + '.html';
  const MENU = [
    ['Inicio', 'index.html'],
    ['Introducción', P + '01Introduccion/Pag_Introduccion.html'],
    ['La proposición', P + '011Proposicion/Proposicion.html', 
      // [
      // ex('Clasificación I', 'Pagina 4/Ejercicios_p4_fotocopias_Clasificación/Ejercicios_p4_fotocopias_Clasificacion.html'),
      // ex('Clasificación II', 'Pagina 4/Ejercicios_p4_fotocopias_Columnas/Ejercicios_p4_fotocopias_Columnas.html')]
    ],
    ['Oposición de proposiciones', P + '02OposicionProposiciones/OposicionProposiciones.html', [
      ex('Proposiciones opuestas I', 'Pagina 5/Ejercicios_p5_fotocopias_Columnas/Ejercicios_p5_fotocopias_Columnas.html'),
      ex('Proposiciones opuestas II', 'Pagina 5/Ejercicios_p5_fotocopias_Columnas2/Ejercicios_p5_fotocopias_Columnas2.html'),
      ex('Proposiciones opuestas III', 'Pagina 6/Ejercicios_p6_fotocopias_Columnas/Ejercicios_p6_fotocopias_Columnas.html')]],
    ['Leyes de la verdad y la falsedad', P + '03LeyesVerdad/LeyesVerdad.html', [
      ex('Deducción I', 'Pagina 7/Ejercicios_p7_fotocopias_Adicionales/Ejercicios_p7_fotocopias_Deduccion.html'),
      ex('Deducción II', 'Pagina 7/Ejercicios_p7_fotocopias_Adicionales/Ejercicios_p7_fotocopias_Deduccion2.html'),
      ex('Posibilidades I', 'Pagina 7/Ejercicios_p7_fotocopias_Posibilidades/Ejercicios_p7_fotocopias_Posibilidades.html'),
      ex('Posibilidades II', 'Pagina 7/Ejercicios_p7_fotocopias_Posibilidades/Ejercicios_p7_fotocopias_Posibilidades2.html')]],
    ['Proposiciones simples y compuestas', P + '04ProposicionesSimplesCompuestas/ProposicionesSimplesCompuestas.html'],
    ['Operadores veritativo-funcionales', P + '05ProposicionesCompuestasOperadoresVeritativoFuncionales/ProposicionesCompuestasOperadoresVF.html'],
    ['Negación', P + '06Negacion/Negacion.html', [['Tabla de verdad', T + 'Negación/Negación.html'], ex('Ejercicios', 'Página 19/Ejercicios_p19_fotocopias_Negacion/Ejercicios_p19_fotocopias_Negacion.html')]],
    ['Conjunción', P + '07Conjuncion/Conjuncion.html', [['Tabla de verdad', T + 'Conjunción/conjuncion.html'], ex('Ejercicios', 'Página 20/Ejercicios_p20_fotocopias_Conjunción/Ejercicios_p20_fotocopias_Conjunción.html')]],
    ['Disyunción excluyente', P + '08DisyuncionExcluyente/DisyExcl.html', [['Tabla de verdad', T + 'D_Excluyente/dexcluyente.html'], ex('Ejercicios', 'Página 21/Ejercicios_p21_fotocopias_DisyExcluyente/Ejercicios_p21_fotocopias_DisyExcluyente.html')]],
    ['Disyunción incluyente', P + '09DisyuncionIncluyente/DisyIncl.html', [['Tabla de verdad', T + 'D_Incluyente/dincluyente.html'], ex('Ejercicios', 'Página 21/Ejercicios_p21_fotocopias_DisyIncl/Ejercicios_p21_fotocopias_DisyIncl.html'), ex('Simbolización con disyunciones', p22('I'))]],
    ['Condicional', P + '10Condicional/Condicional.html', [['Tabla de verdad', T + 'Condicional/condicional.html'], ex('Ejercicios', 'Pagina 25/Ejercicios_p25_Condicional.html'), ex('Relaciona columnas', 'Pagina 25/Ejercicios_p25_Condicional2.html')]],
    ['Bicondicional', P + '11Bicondicional/Bicondicional.html', [['Tabla de verdad', T + 'Bicondicional/bicondicional.html'], ex('Ejercicios', 'Pagina 26/Ejercicios_p26_Bicondicional/Ejercicios_p26_Bicondicional.html')]],
    ['Jerarquía y signos de agrupación', P + '12JerarquiaOperacionesSignosAgrupacion/JerarquiaOperacionesSA.html', [
      ex('Paréntesis redundantes', 'Pagina 22/Ejercicios_p22_Parentesis/Ejercicios_p22_Parentesis.html'),
      ex('Disyunciones y paréntesis', p22('II')), ex('Jerarquía 1', p24('')), ex('Jerarquía 2', p24('1')), ex('Jerarquía 3', p24('2'))]],
    ['Ejercicios de simbolización', P + '13EjerciciosSimbolizacion/EjerciciosSimbolizacion.html', [
      ex('Simbolización I', 'Ejercicio_Adicional_Bicondicional_Y_Otros/Ejercicio_Adicional_Bicondicional_Y_Otros.html'),
      ex('Simbolización II', 'Traducciones/EX_Traduccion_II_DeEspañolASimbolos/EX_Traduccion_II_DeEspañolASimbolos.html'),
      ex('Simbolización III', 'Traducciones/EX_Traduccion_III_DeEspañolASimbolos/EX_Traduccion_III_DeEspañolASimbolos.html')]],
    ['Tablas de verdad', P + '14TablasVerdad/TablasVerdad.html', [
      ['Elaboración I', EL + 'Ejercicio_ElaboracionTablasdeVerdad-I/Ejercicio_ElaboracionTablasdeVerdad-I.html'],
      ['Elaboración II-1', EL + 'Ejercicio_ElaboracionTablasdeVerdad-II/Ejercicio_ElaboracionTablasdeVerdad-II.html'],
      ['Elaboración II-2', EL + 'Ejercicio_ElaboracionTablasdeVerdad-II/Ejercicio1_ElaboracionTablasdeVerdad-II.html'],
      ['Elaboración II-3', EL + 'Ejercicio_ElaboracionTablasdeVerdad-II/Ejercicio2_ElaboracionTablasdeVerdad-II.html'],
      ['Elaboración III-1', EL + 'Ejercicio_ElaboracionTablasdeVerdad-III/Ejercicio_ElaboracionTablasdeVerdad-III.html'],
      ['Elaboración III-2', EL + 'Ejercicio_ElaboracionTablasdeVerdad-III/Ejercicio1_ElaboracionTablasdeVerdad-III.html']
    ].concat(ivName.map((n, i) => ['Elaboración IV-' + (i + 1), IV + n + '.html']))],
    ['Consideraciones finales', P + '15Consideraciones/consideraciones.html']
  ];
  const href = path => new URL(path.split('/').map(encodeURIComponent).join('/'), ROOT).href;

  function buildMenu() {
    const here = decodeURIComponent(location.pathname).normalize();
    const current = path => here.endsWith('/' + path) || (path === 'index.html' && here === decodeURIComponent(new URL(ROOT).pathname));
    const toggle = el('button', 'g-menu-toggle', '☰ Menú'); toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false');
    const shade = el('div', 'g-shade'); shade.hidden = true;
    const nav = el('nav', 'g-menu'); nav.setAttribute('aria-label', 'Menú general'); nav.hidden = true;
    const close = el('button', 'g-menu-close', '✕ Cerrar'); close.type = 'button'; nav.appendChild(close);
    const list = el('ul'); nav.appendChild(list);
    const link = (label, path) => { const a = el('a', null, label); a.href = href(path); if (current(path)) a.setAttribute('aria-current', 'page'); return a; };
    MENU.forEach(([label, path, kids]) => {
      const li = el('li'); const row = el('div', 'g-row'); row.appendChild(link(label, path)); li.appendChild(row);
      if (kids) {
        const open = current(path) || kids.some(k => current(k[1]));
        const more = el('button', 'g-more', open ? '−' : '+'); more.type = 'button';
        more.setAttribute('aria-label', 'Mostrar ejercicios de ' + label); more.setAttribute('aria-expanded', String(open));
        const sub = el('ul'); sub.hidden = !open;
        kids.forEach(([l, p]) => { const s = el('li'); s.appendChild(link(l, p)); sub.appendChild(s); });
        more.addEventListener('click', () => { sub.hidden = !sub.hidden; more.textContent = sub.hidden ? '+' : '−'; more.setAttribute('aria-expanded', String(!sub.hidden)); });
        row.appendChild(more); li.appendChild(sub);
      }
      list.appendChild(li);
    });
    const show = on => { nav.hidden = shade.hidden = !on; toggle.setAttribute('aria-expanded', String(on)); document.body.classList.toggle('g-noscroll', on); (on ? close : toggle).focus(); };
    toggle.addEventListener('click', () => show(nav.hidden));
    close.addEventListener('click', () => show(false));
    shade.addEventListener('click', () => show(false));
    nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.hidden = shade.hidden = true; document.body.classList.remove('g-noscroll'); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) show(false); });
    document.body.append(toggle, shade, nav);
    document.body.classList.add('g-has-menu');
  }

  // Tablas de datos anchas: desplazamiento horizontal propio en lugar de deformarse.
  function wrapTables() {
    $$('table').forEach(t => {
      if (t.classList.contains('g-layout') || t.closest('.g-scroll, .g-layout-none')) return;
      const w = el('div', 'g-scroll'); t.parentNode.insertBefore(w, t); w.appendChild(t);
    });
  }

  ready(() => { buildMenu(); wrapTables(); });
  window.Guia = { quiz, fields, checks, radios, dnd, mark, wrap, sameFormula, parse, evaluate, tokens, ready };
})();
