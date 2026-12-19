/* Ergo en clase · interfaz y reglas de la partida */
(function () {
  'use strict';
  var L = window.ErgoLogic;

  /* ================= Configuración ================= */
  var NUM_TEAMS = 8;
  var TEAM_VAR = ['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D']; // equipos 1-8
  var STORAGE_KEY = 'ergo-clase-v1';

  // Montones: dos mazos de Ergo (110 cartas)
  var PILES = [
    { id: 'A', name: 'Variable A', kind: 'var', v: 'A', total: 8 },
    { id: 'B', name: 'Variable B', kind: 'var', v: 'B', total: 8 },
    { id: 'C', name: 'Variable C', kind: 'var', v: 'C', total: 8 },
    { id: 'and', name: 'Y', kind: 'op', v: 'and', total: 8 },
    { id: 'D', name: 'Variable D', kind: 'var', v: 'D', total: 8 },
    { id: 'or', name: 'O', kind: 'op', v: 'or', total: 8 },
    { id: 'imp', name: 'ENTONCES', kind: 'op', v: 'imp', total: 8 },
    { id: 'not', name: 'NO', kind: 'not', total: 12 },
    { id: 'paren', name: 'Paréntesis', kind: 'paren', total: 16 },
    { id: 'wildV', name: 'Comodín de variable', kind: 'wildV', total: 2 },
    { id: 'wildO', name: 'Comodín de operador', kind: 'wildO', total: 2 },
    { id: 'tabula', name: 'Tabula Rasa', kind: 'tabula', total: 2 },
    { id: 'revol', name: 'Revolución', kind: 'revol', total: 2 },
    { id: 'falacia', name: 'Falacia', kind: 'falacia', total: 6 },
    { id: 'just', name: 'Justificación', kind: 'just', total: 6 },
    { id: 'ergo', name: 'Ergo', kind: 'ergo', total: 6 }
  ];
  var PILE = {};
  PILES.forEach(function (p) { PILE[p.id] = p; });
  var TOTAL_CARDS = PILES.reduce(function (s, p) { return s + p.total; }, 0);

  var OP_WORD = { and: 'Y', or: 'O', imp: 'ENTONCES' };
  var OP_SYM = L.OP_SYM;
  var SPECIAL = {
    tabula: { sym: '✎', word: 'Tabula Rasa' },
    revol: { sym: '⇄', word: 'Revolución' },
    falacia: { sym: '⚡', word: 'Falacia' },
    just: { sym: '🛡', word: 'Justificación' },
    ergo: { sym: '∴', word: 'Ergo' },
    wildV: { sym: '★', word: 'Comodín variable' },
    wildO: { sym: '★', word: 'Comodín operador' }
  };
  // Cartas que se colocan en la demostración (bloqueadas por una Falacia)
  var PROOF_KINDS = { var: 1, op: 1, not: 1, paren: 1, tabula: 1, revol: 1 };

  /* ================= Estado ================= */
  var state, history = [];
  var ui = { sel: null, modal: null };

  function freshCounts() {
    var c = {};
    PILES.forEach(function (p) { c[p.id] = p.total; });
    return c;
  }
  function freshTeams() {
    var t = [];
    for (var i = 0; i < NUM_TEAMS; i++) t.push({ fallacy: 0, immune: false });
    return t;
  }
  function newGameState() {
    return {
      version: 1,
      round: 1, startTeam: 0, current: 0, actionsLeft: 2, blocked: false, turnNo: 1,
      rows: [[], [], [], []],
      counts: freshCounts(),
      scores: { A: 0, B: 0, C: 0, D: 0 },
      teams: freshTeams(),
      log: ['Empieza la ronda 1. Turno del equipo 1.'],
      nextId: 1,
      phase: 'play',      // play | roundEnd | gameOver
      result: null,
      pendingBreak: null
    };
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: state, history: history.slice(-40) }));
    } catch (e) { /* sin almacenamiento: no pasa nada */ }
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var data = JSON.parse(raw);
      if (!data.state || data.state.version !== 1) return false;
      state = data.state; history = data.history || [];
      return true;
    } catch (e) { return false; }
  }

  // Toda acción pasa por aquí: guarda una copia para poder deshacer
  function act(fn) {
    history.push(JSON.stringify(state));
    if (history.length > 80) history.shift();
    ui.sel = null;
    fn();
    save();
    render();
  }
  function undo() {
    if (!history.length) { toast('No hay nada que deshacer'); return; }
    state = JSON.parse(history.pop());
    ui.sel = null; ui.modal = null;
    save(); render();
    toast('Se ha deshecho la última acción');
  }

  function log(msg) {
    state.log.unshift(msg);
    if (state.log.length > 30) state.log.pop();
  }

  /* ================= Utilidades ================= */
  function teamName(i) { return 'Equipo ' + (i + 1); }
  function teamVar(i) { return TEAM_VAR[i]; }
  function teamFull(i) { return teamName(i) + ' (' + teamVar(i) + ')'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function allRowsOk() { return state.rows.every(function (r) { return L.checkRow(r).ok; }); }
  function proofCardCount() { return state.rows.reduce(function (s, r) { return s + r.length; }, 0); }
  function tokLabel(t) {
    if (t.k === 'V') return t.v;
    if (t.k === 'O') return OP_SYM[t.v];
    if (t.k === 'N') return '~';
    return t.k === 'L' ? '(' : ')';
  }
  function rowText(r) { return r.map(tokLabel).join(' '); }
  function selLabel(sel) {
    if (!sel) return '';
    if (sel.tok) return tokName(sel.tok) + (sel.tok.wild ? ' (comodín)' : '');
    return PILE[sel.pile].name;
  }
  function tokName(t) {
    if (t.k === 'V') return 'la variable ' + t.v;
    if (t.k === 'O') return 'el operador ' + OP_WORD[t.v] + ' (' + OP_SYM[t.v] + ')';
    if (t.k === 'N') return 'el NO (~)';
    return 'el paréntesis';
  }

  /* ================= Turnos ================= */
  function spendAction(n) {
    state.actionsLeft -= n;
    if (state.actionsLeft <= 0) endTurn();
  }

  function endTurn() {
    var cur = state.current;
    // Una Tabula Rasa que dejó la demostración rota y no se arregló se deshace
    if (state.pendingBreak) {
      if (!allRowsOk()) {
        state.rows = state.pendingBreak.rows;
        state.counts = state.pendingBreak.counts;
        log(teamName(cur) + ': la Tabula Rasa se deshace porque la demostración no quedó bien al acabar el turno.');
        if (!ui.modal) {
          ui.modal = {
            type: 'penalty', team: cur,
            msg: 'Después de una Tabula Rasa, al acabar el turno la demostración tiene que cumplir todas las reglas de sintaxis. Se deshace la Tabula Rasa y la carta vuelve a la mano.'
          };
        }
      }
      state.pendingBreak = null;
    }
    // Cuenta atrás de la Falacia
    var t = state.teams[cur];
    if (state.blocked && t.fallacy > 0) {
      t.fallacy--;
      if (t.fallacy === 0) {
        state.counts.falacia++;
        log('La Falacia del ' + teamName(cur) + ' termina y vuelve al fondo del mazo.');
      }
    }
    state.current = (cur + 1) % NUM_TEAMS;
    state.actionsLeft = 2;
    state.turnNo++;
    state.blocked = state.teams[state.current].fallacy > 0;
    log('Turno del ' + teamFull(state.current) + (state.blocked ? ' (bajo Falacia)' : '') + '.');
  }

  function penalize(msg, what) {
    log('✗ ' + teamName(state.current) + ': jugada incorrecta. Pierde el turno.');
    ui.modal = { type: 'penalty', team: state.current, msg: msg, what: what };
    endTurn();
  }

  /* ================= Acciones de cartas ================= */
  function newTok(sel) {
    var t = { k: sel.tok.k, pile: sel.pile, id: state.nextId++ };
    if (sel.tok.v) t.v = sel.tok.v;
    if (sel.tok.wild) t.wild = true;
    return t;
  }

  function placeCard(sel, r, pos) {
    act(function () {
      var row = state.rows[r].slice();
      var tok = newTok(sel);
      row.splice(pos, 0, tok);
      var chk = L.checkRow(row);
      if (!chk.ok) {
        penalize(chk.error, 'Querían poner ' + tokName(tok) + '. Así quedaría la premisa ' + (r + 1) + ': ' + rowText(row));
        return;
      }
      state.rows[r] = row;
      state.counts[sel.pile]--;
      log(teamName(state.current) + ' pone ' + tokLabel(tok) + ' en la premisa ' + (r + 1) + '.');
      spendAction(1);
    });
  }

  function placeParens(open, r2, pos2) {
    act(function () {
      var r = open.r, pos = open.pos;
      if (r2 !== r || pos2 < pos) {
        penalize(L.MSG.parenOrder);
        return;
      }
      var row = state.rows[r].slice();
      row.splice(pos2, 0, { k: 'R', pile: 'paren', id: state.nextId++ });
      row.splice(pos, 0, { k: 'L', pile: 'paren', id: state.nextId++ });
      var chk = L.checkRow(row);
      if (!chk.ok) {
        penalize(chk.error, 'Así quedaría la premisa ' + (r + 1) + ': ' + rowText(row));
        return;
      }
      state.rows[r] = row;
      state.counts.paren -= 2;
      log(teamName(state.current) + ' pone un par de paréntesis en la premisa ' + (r + 1) + '.');
      spendAction(2);
    });
  }

  function tabulaRasa(pile, r, i) {
    act(function () {
      var before = { rows: JSON.parse(JSON.stringify(state.rows)), counts: JSON.parse(JSON.stringify(state.counts)) };
      var row = state.rows[r].slice();
      var tok = row[i];
      var removed = [tok];
      if (tok.k === 'L' || tok.k === 'R') {
        // Los paréntesis salen por parejas
        var depth = 0, j;
        if (tok.k === 'L') {
          for (j = i; j < row.length; j++) { if (row[j].k === 'L') depth++; if (row[j].k === 'R') depth--; if (depth === 0) break; }
        } else {
          for (j = i; j >= 0; j--) { if (row[j].k === 'R') depth++; if (row[j].k === 'L') depth--; if (depth === 0) break; }
        }
        removed.push(row[j]);
        row = row.filter(function (x, k) { return k !== i && k !== j; });
      } else {
        row.splice(i, 1);
      }
      state.rows[r] = row;
      removed.forEach(function (x) { state.counts[x.pile]++; }); // vuelven al fondo del mazo
      state.counts[pile]--;
      var what = removed.length === 2 ? 'un par de paréntesis' : tokLabel(tok);
      var chk = L.checkRow(row);
      if (!chk.ok) {
        if (state.actionsLeft > 1 && !state.pendingBreak) {
          state.pendingBreak = before;
          log(teamName(state.current) + ' usa Tabula Rasa y quita ' + what + ' de la premisa ' + (r + 1) + '. ¡Hay que arreglar la premisa!');
          toast('La premisa ' + (r + 1) + ' ha quedado mal. Con la siguiente carta hay que arreglarla o se deshará la Tabula Rasa.', 6000);
        } else {
          state.rows = before.rows; state.counts = before.counts;
          penalize('Después de una Tabula Rasa la demostración tiene que cumplir las reglas al acabar el turno, y ya no os queda otra jugada para arreglarla. ' + chk.error);
          return;
        }
      } else {
        log(teamName(state.current) + ' usa Tabula Rasa y quita ' + what + ' de la premisa ' + (r + 1) + '.');
      }
      spendAction(1);
    });
  }

  function revolution(a, b) {
    act(function () {
      var ta = state.rows[a.r][a.i], tb = state.rows[b.r][b.i];
      if (ta.k !== tb.k || (ta.k !== 'V' && ta.k !== 'O')) {
        penalize('La Revolución solo intercambia dos cartas del mismo tipo: dos variables o dos operadores (Y, O, ENTONCES).');
        return;
      }
      state.rows[a.r][a.i] = tb;
      state.rows[b.r][b.i] = ta;
      state.counts.revol--;
      log(teamName(state.current) + ' usa Revolución: intercambia ' + tokLabel(ta) + ' y ' + tokLabel(tb) + '.');
      spendAction(1);
    });
  }

  function playFallacy(target) {
    act(function () {
      var t = state.teams[target];
      if (target === state.current) { penalize('La Falacia se juega contra otro equipo, no contra el propio.'); return; }
      if (t.fallacy > 0) { penalize('El ' + teamName(target) + ' ya tiene una Falacia delante.'); return; }
      if (t.immune) { penalize('El ' + teamName(target) + ' usó una Justificación en esta ronda y ya no puede recibir más Falacias.'); return; }
      t.fallacy = 3;
      state.counts.falacia--;
      log(teamName(state.current) + ' lanza una Falacia contra el ' + teamFull(target) + ': no podrá poner cartas en la demostración en sus 3 próximos turnos.');
      spendAction(1);
    });
  }

  function playJustification(pile, target) {
    act(function () {
      var t = state.teams[target];
      t.fallacy = 0;
      t.immune = true;
      state.counts[pile]--;
      if (target === state.current) {
        state.blocked = false;
        log(teamName(target) + ' juega una Justificación y anula su Falacia. Ya no puede recibir más Falacias en esta ronda.');
        spendAction(1);
      } else {
        log(teamName(target) + ' responde con una Justificación y anula su Falacia. Ya no puede recibir más Falacias en esta ronda.');
      }
    });
  }

  function discard(pileId) {
    act(function () {
      state.counts[pileId]--;
      log(teamName(state.current) + ' descarta una carta (' + PILE[pileId].name + ').');
      spendAction(1);
    });
  }

  function playErgo(pile) {
    act(function () {
      var rows = state.rows.filter(function (r) { return r.length; });
      var present = {};
      rows.forEach(function (r) { r.forEach(function (t) { if (t.k === 'V') present[t.v] = true; }); });
      var missing = L.VARS.filter(function (v) { return !present[v]; });
      if (missing.length) {
        penalize('Para jugar Ergo tienen que estar las cuatro variables en la demostración. Falta' + (missing.length > 1 ? 'n: ' : ': ') + missing.join(', ') + '.');
        return;
      }
      for (var i = 0; i < 4; i++) {
        var chk = L.checkRow(state.rows[i]);
        if (!chk.ok) { penalize('Para jugar Ergo la demostración tiene que estar bien construida. Premisa ' + (i + 1) + ': ' + chk.error); return; }
        if (state.rows[i].length && !chk.complete) {
          penalize('Para jugar Ergo todas las premisas tienen que estar completas: la premisa ' + (i + 1) + ' ' + L.incompleteReason(state.rows[i]) + '.');
          return;
        }
      }
      state.counts[pile]--;
      log('¡' + teamName(state.current) + ' juega Ergo y cierra la ronda!');
      closeRound('ergo');
    });
  }

  // reason: ergo | mazo | final
  function closeRound(reason) {
    var rows = state.rows.filter(function (r) { return r.length; });
    var res = { reason: reason, round: state.round, team: state.current, wellFormed: false, report: null, problem: '' };
    if (!rows.length) {
      res.problem = 'La demostración está vacía.';
    } else {
      var bad = null;
      state.rows.forEach(function (r, i) {
        if (!r.length || bad) return;
        var chk = L.checkRow(r);
        if (!chk.ok) bad = 'La premisa ' + (i + 1) + ' no cumple las reglas: ' + chk.error;
        else if (!chk.complete) bad = 'La premisa ' + (i + 1) + ' está incompleta: ' + L.incompleteReason(r) + '.';
      });
      if (bad) res.problem = bad;
      else {
        res.wellFormed = true;
        res.report = L.evaluate(rows);
        res.rowsText = rows.map(rowText);
        res.report.winners.forEach(function (v) { state.scores[v] += res.report.points; });
      }
    }
    if (res.wellFormed && res.report.winners.length) {
      log('Ronda ' + state.round + ': ' + res.report.winners.join(', ') + ' +' + res.report.points + ' puntos.');
    } else {
      log('Ronda ' + state.round + ': nadie puntúa.');
    }
    state.result = res;
    state.phase = 'roundEnd';
    state.pendingBreak = null;
  }

  function nextRound() {
    act(function () {
      state.round++;
      state.startTeam = (state.startTeam + 1) % NUM_TEAMS;
      state.current = state.startTeam;
      state.actionsLeft = 2;
      state.blocked = false;
      state.rows = [[], [], [], []];
      state.counts = freshCounts();
      state.teams = freshTeams();
      state.phase = 'play';
      state.result = null;
      state.pendingBreak = null;
      log('Empieza la ronda ' + state.round + '. Se recogen y barajan todas las cartas. Empieza el ' + teamFull(state.current) + '.');
    });
  }

  function finishGame() {
    act(function () {
      if (state.phase === 'play') {
        if (proofCardCount() > 0) closeRound('final');
        else state.result = null;
      }
      state.phase = 'gameOver';
      log('Fin de la partida.');
    });
  }

  /* ================= Selección (lo que toca el alumnado) ================= */
  function tapPile(id) {
    if (state.phase !== 'play') return;
    var p = PILE[id];
    if (state.counts[id] <= 0) return;
    if (ui.sel && ui.sel.pile === id) { ui.sel = null; render(); return; }
    if (state.blocked && PROOF_KINDS[p.kind]) {
      toast('El ' + teamName(state.current) + ' está bajo una Falacia: no puede poner cartas en la demostración. Puede descartar o jugar Justificación, Falacia o Ergo.', 5000);
      return;
    }
    switch (p.kind) {
      case 'var': ui.sel = { pile: id, mode: 'place', tok: { k: 'V', v: p.v } }; break;
      case 'op': ui.sel = { pile: id, mode: 'place', tok: { k: 'O', v: p.v } }; break;
      case 'not': ui.sel = { pile: id, mode: 'place', tok: { k: 'N' } }; break;
      case 'paren':
        if (state.actionsLeft < 2) { toast('Los paréntesis se juegan de dos en dos y ocupan las dos jugadas del turno. Ya habéis jugado una carta.', 5000); return; }
        if (state.counts.paren < 2) { toast('Solo queda un paréntesis en juego: hace falta una pareja.'); return; }
        ui.sel = { pile: id, mode: 'paren', open: null };
        break;
      case 'tabula':
      case 'revol':
        if (!proofCardCount()) { toast('La demostración está vacía.'); return; }
        ui.sel = { pile: id, mode: p.kind, first: null };
        break;
      case 'falacia':
        ui.sel = { pile: id, mode: 'falacia' };
        ui.modal = { type: 'teams', purpose: 'falacia' };
        break;
      case 'just':
        openJustification(id);
        return;
      case 'ergo':
        ui.sel = { pile: id, mode: 'ergo' };
        ui.modal = { type: 'confirmErgo', pile: id };
        break;
      case 'wildV':
      case 'wildO':
        ui.sel = { pile: id, mode: 'wild' };
        ui.modal = { type: 'wild', pile: id };
        break;
    }
    render();
  }

  function openJustification(pile) {
    var any = state.teams.some(function (t) { return t.fallacy > 0; });
    if (!any) { toast('Ahora mismo no hay ninguna Falacia que anular.'); ui.sel = null; render(); return; }
    ui.sel = { pile: pile, mode: 'just' };
    ui.modal = { type: 'teams', purpose: 'just' };
    render();
  }

  function chooseWild(pile, choice) {
    ui.modal = null;
    if (choice === 'ergo') { ui.sel = { pile: pile, mode: 'ergo' }; ui.modal = { type: 'confirmErgo', pile: pile }; render(); return; }
    if (choice === 'just') { openJustification(pile); return; }
    if (state.blocked) {
      ui.sel = null; render();
      toast('Bajo una Falacia no se pueden poner cartas en la demostración.');
      return;
    }
    var tok;
    if (choice === 'not') tok = { k: 'N', wild: true };
    else if (choice === 'and' || choice === 'or' || choice === 'imp') tok = { k: 'O', v: choice, wild: true };
    else tok = { k: 'V', v: choice, wild: true };
    ui.sel = { pile: pile, mode: 'place', tok: tok };
    render();
  }

  function tapGap(r, pos) {
    var sel = ui.sel;
    if (!sel) return;
    if (sel.mode === 'place') placeCard(sel, r, pos);
    else if (sel.mode === 'paren') {
      if (!sel.open) { sel.open = { r: r, pos: pos }; render(); }
      else placeParens(sel.open, r, pos);
    }
  }

  function tapCard(r, i) {
    var sel = ui.sel;
    if (!sel) return;
    if (sel.mode === 'tabula') tabulaRasa(sel.pile, r, i);
    else if (sel.mode === 'revol') {
      if (!sel.first) { sel.first = { r: r, i: i }; render(); }
      else if (sel.first.r === r && sel.first.i === i) { sel.first = null; render(); }
      else revolution(sel.first, { r: r, i: i });
    }
  }

  /* ================= Pintar ================= */
  var SVG_PATH = {
    or: '<path d="M18 22 L50 80 L82 22" fill="none"/>',
    and: '<circle cx="50" cy="52" r="13" stroke="none" fill="currentColor"/>',
    imp: '<path d="M20 24 H52 A26 26 0 0 1 52 76 H20" fill="none"/>',
    not: '<path d="M12 60 C26 30 42 30 50 50 S74 70 88 40" fill="none"/>'
  };
  function symSVG(name) {
    return '<svg class="opsvg" viewBox="0 0 100 100" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG_PATH[name] + '</svg>';
  }
  function cardHTML(o) {
    // o: {kind, v, wild, extra}
    var cls = 'card', sym = '', word = '';
    switch (o.kind) {
      case 'V': cls += ' var v-' + o.v; sym = o.v; break;
      case 'O': cls += ' op'; sym = OP_SYM[o.v]; word = OP_WORD[o.v]; break;
      case 'N': cls += ' not'; sym = '~'; word = 'NO'; break;
      case 'L': cls += ' paren'; sym = '('; break;
      case 'R': cls += ' paren'; sym = ')'; break;
      case 'P': cls += ' paren'; sym = '( )'; break;
      default:
        cls += ' special s-' + o.kind; sym = SPECIAL[o.kind].sym; word = SPECIAL[o.kind].word;
    }
    if (o.wild) cls += ' wild';
    if (o.extra) cls += ' ' + o.extra;
    var symHtml = o.kind === 'O' ? symSVG(o.v) : o.kind === 'N' ? symSVG('not') : esc(sym);
    return '<div class="' + cls + '">' + (o.wild ? '<span class="star">★</span>' : '') +
      '<span class="sym">' + symHtml + '</span>' + (word ? '<span class="word">' + esc(word) + '</span>' : '') + '</div>';
  }
  function pileCardHTML(p) {
    if (p.kind === 'var') return cardHTML({ kind: 'V', v: p.v });
    if (p.kind === 'op') return cardHTML({ kind: 'O', v: p.v });
    if (p.kind === 'not') return cardHTML({ kind: 'N' });
    if (p.kind === 'paren') return cardHTML({ kind: 'P', extra: 'paren-pile' });
    return cardHTML({ kind: p.kind });
  }

  function render() {
    $('roundPlate').textContent = 'Ronda ' + state.round;
    $('btnUndo').disabled = !history.length;
    renderWheel();
    renderBoard();
    renderPiles();
    renderScores();
    renderHint();
    renderLog();
    renderModal();
    var playing = state.phase === 'play';
    $('btnEndTurn').disabled = !playing;
    $('btnDeckOut').disabled = !playing;
  }

  function renderWheel() {
    var w = $('wheel'), size = w.clientWidth || 236, R = size / 2 - 30, html = '';
    for (var i = 0; i < NUM_TEAMS; i++) {
      var ang = -Math.PI / 2 + i * 2 * Math.PI / NUM_TEAMS;
      var x = size / 2 + R * Math.cos(ang), y = size / 2 + R * Math.sin(ang);
      var t = state.teams[i];
      var badge = t.fallacy > 0 ? '<span class="badge" title="Falacia: turnos que quedan">⚡' + t.fallacy + '</span>'
        : t.immune ? '<span class="badge shield" title="Usó Justificación">🛡</span>' : '';
      html += '<div class="team-chip bg-' + teamVar(i) + (i === state.current && state.phase === 'play' ? ' current' : '') +
        '" style="left:' + x + 'px;top:' + y + 'px">' + (i + 1) + '<small>' + teamVar(i) + '</small>' + badge + '</div>';
    }
    var c = state.current;
    var dots = '';
    for (var d = 0; d < 2; d++) dots += '<span class="dot' + (d < state.actionsLeft ? ' on' : '') + '"></span>';
    html += '<div class="wheel-center">' +
      (state.phase === 'play'
        ? '<div class="dots" title="Cartas que quedan por jugar en este turno">' + dots + '</div><div class="who">jugadas</div>'
        : '<div class="who">ronda<br>terminada</div>') + '</div>';
    var tb = $('turnBox');
    if (state.phase === 'play') {
      tb.className = 'turn-box bg-' + teamVar(c);
      tb.innerHTML = '<span class="who">Juega</span> <b>Equipo ' + (c + 1) + '</b> <span class="vartag">' + teamVar(c) + '</span>' +
        (state.blocked ? '<div class="blocked-note">⚡ bajo Falacia</div>' : '');
    } else {
      tb.className = 'turn-box';
      tb.innerHTML = 'Ronda terminada';
    }
    w.innerHTML = html;
  }

  function renderBoard() {
    var b = $('board');
    var sel = ui.sel;
    var showGaps = sel && (sel.mode === 'place' || sel.mode === 'paren');
    var pickCards = sel && (sel.mode === 'tabula' || sel.mode === 'revol');
    // tamaño de carta según la premisa más larga
    var maxLen = 1;
    state.rows.forEach(function (r) { maxLen = Math.max(maxLen, r.length); });
    var avail = (b.clientWidth || 900) - 130;
    var slots = maxLen + (showGaps ? (maxLen + 1) * 0.6 : 0.2);
    var byW = avail / slots - 6;
    var byH = ((b.clientHeight || 600) - 60) / 4 / 1.25 - 16;
    var cw = Math.max(34, Math.min(92, byW, byH));
    b.style.setProperty('--cw', cw.toFixed(0) + 'px');

    var html = '';
    state.rows.forEach(function (row, r) {
      var chk = L.checkRow(row);
      var st = '';
      if (row.length) {
        st = !chk.ok ? '<span class="state bad">✗ mal</span>' : chk.complete ? '<span class="state ok">✓ completa</span>' : '<span class="state inc">… incompleta</span>';
      }
      html += '<div class="premise' + (row.length ? ' filled' : '') + (!chk.ok ? ' broken' : '') + '">' +
        '<div class="premise-label">Premisa<b>' + (r + 1) + '</b>' + st + '</div><div class="cards-row">';
      if (!row.length) {
        if (showGaps) html += gapHTML(r, 0, true);
        else html += '<span class="empty-text">vacía</span>';
      } else {
        for (var i = 0; i <= row.length; i++) {
          html += showGaps ? gapHTML(r, i, false) : '<span class="gap"></span>';
          if (i < row.length) {
            var t = row[i];
            var extra = '';
            if (pickCards) extra = 'pickable';
            if (sel && sel.mode === 'revol' && sel.first && sel.first.r === r && sel.first.i === i) extra = 'picked';
            var c = cardHTML({ kind: t.k, v: t.v, wild: t.wild, extra: extra });
            html += pickCards ? '<span data-card="' + r + ',' + i + '">' + c + '</span>' : c;
          }
        }
      }
      html += '</div></div>';
    });
    b.innerHTML = html;
  }
  function gapHTML(r, pos, alone) {
    var sel = ui.sel, mark = '';
    var isOpen = sel && sel.mode === 'paren' && sel.open && sel.open.r === r && sel.open.pos === pos;
    if (isOpen) mark = '(';
    return '<button class="gap live' + (alone ? ' alone' : '') + (isOpen ? ' open-mark' : '') + '" data-gap="' + r + ',' + pos + '" aria-label="Colocar aquí">' + mark + '</button>';
  }

  function renderPiles() {
    var html = '', left = 0;
    PILES.forEach(function (p) {
      var n = state.counts[p.id];
      left += n;
      if (n <= 0) {
        html += '<div class="pile empty"><div class="slot">agotado</div><div class="pile-name">' + esc(p.name) + '</div></div>';
        return;
      }
      var locked = state.phase !== 'play' || (state.blocked && PROOF_KINDS[p.kind]);
      var selected = ui.sel && ui.sel.pile === p.id;
      html += '<div class="pile">' +
        '<button class="pile-card' + (selected ? ' selected' : '') + (locked ? ' locked' : '') + '" data-pile="' + p.id + '" aria-label="' + esc(p.name) + '">' +
        '<span class="count">' + n + '</span>' + pileCardHTML(p) + '</button>' +
        '<div class="pile-name">' + esc(p.name) + '</div>' +
        '<button class="btn discard" data-discard="' + p.id + '"' + (state.phase !== 'play' ? ' disabled' : '') + '>Descartar</button>' +
        '</div>';
    });
    $('piles').innerHTML = html;
    $('totalLeft').textContent = '· quedan ' + left + ' de ' + TOTAL_CARDS;
  }

  function renderScores() {
    var html = '';
    L.VARS.forEach(function (v, i) {
      html += '<div class="score bg-' + v + '"><div class="letter">' + v + '</div><div class="pts">' + state.scores[v] +
        '</div><div class="teams">equipos ' + (i + 1) + ' y ' + (i + 5) + '</div></div>';
    });
    $('scores').innerHTML = html;
  }

  function renderHint() {
    var bar = $('hintBar'), txt = '', cls = '';
    var sel = ui.sel, cur = teamFull(state.current);
    if (state.phase !== 'play') txt = 'La ronda ha terminado.';
    else if (sel && sel.mode === 'place') { txt = 'Jugáis ' + selLabel(sel) + '. Tocad dónde colocarla. Están iluminadas todas las posiciones: ¿cuál es correcta? ¡Discutidlo!'; cls = 'active'; }
    else if (sel && sel.mode === 'paren') { txt = sel.open ? 'Ahora tocad dónde va el paréntesis de cierre “)”.' : 'Paréntesis: tocad primero dónde va el de apertura “(”.'; cls = 'active'; }
    else if (sel && sel.mode === 'tabula') { txt = 'Tabula Rasa: tocad la carta de la demostración que queréis quitar.'; cls = 'active'; }
    else if (sel && sel.mode === 'revol') { txt = sel.first ? 'Revolución: tocad la otra carta para intercambiarlas.' : 'Revolución: tocad dos cartas del mismo tipo (dos variables o dos operadores).'; cls = 'active'; }
    else if (state.pendingBreak) { txt = '⚠ La demostración está rota por la Tabula Rasa: ' + cur + ' tiene que arreglarla con su siguiente carta.'; cls = 'warn'; }
    else if (state.blocked) { txt = '⚡ ' + cur + ' está bajo una Falacia: solo puede descartar o jugar Justificación, Falacia o Ergo.'; cls = 'warn'; }
    else txt = 'Turno del ' + cur + '. Tocad el montón de la carta que vais a jugar (o “Descartar”).';
    bar.className = 'hint-bar ' + cls;
    $('hintText').textContent = txt;
    $('btnCancel').hidden = !sel;
  }

  function renderLog() {
    $('log').innerHTML = state.log.slice(0, 7).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');
  }

  /* ---------- Ventanas ---------- */
  function renderModal() {
    var m = ui.modal, html = '', cls = 'modal';
    if (!m) {
      if (state.phase === 'roundEnd') m = { type: 'result' };
      else if (state.phase === 'gameOver') m = { type: 'final' };
    }
    if (!m) { $('modalBackdrop').hidden = true; return; }
    switch (m.type) {
      case 'penalty':
        cls += ' penalty';
        html = '<h2>✗ Jugada incorrecta</h2>' +
          '<div class="rule-box">' + esc(m.msg) + '</div>' +
          (m.what ? '<p class="note">' + esc(m.what) + '</p>' : '') +
          '<p>El <b>' + esc(teamFull(m.team)) + '</b> pierde el turno (no pierde puntos). La carta vuelve a su mano.</p>' +
          '<div class="actions"><button class="btn" data-act="undo">Ha sido un error al tocar: deshacer</button>' +
          '<button class="btn btn-accent" data-act="close">Seguir: turno del ' + esc(teamFull(state.current)) + '</button></div>';
        break;
      case 'wild':
        var p = PILE[m.pile], opts;
        if (p.kind === 'wildV') opts = [['A', cardHTML({ kind: 'V', v: 'A', wild: true }), 'A'], ['B', cardHTML({ kind: 'V', v: 'B', wild: true }), 'B'], ['C', cardHTML({ kind: 'V', v: 'C', wild: true }), 'C'], ['D', cardHTML({ kind: 'V', v: 'D', wild: true }), 'D']];
        else opts = [['not', cardHTML({ kind: 'N', wild: true }), 'NO'], ['and', cardHTML({ kind: 'O', v: 'and', wild: true }), 'Y'], ['or', cardHTML({ kind: 'O', v: 'or', wild: true }), 'O'], ['imp', cardHTML({ kind: 'O', v: 'imp', wild: true }), 'ENTONCES']];
        opts.push(['ergo', cardHTML({ kind: 'ergo' }), 'Ergo'], ['just', cardHTML({ kind: 'just' }), 'Justificación']);
        html = '<h2>' + esc(p.name) + '</h2><p>¿Como qué carta lo jugáis?</p><div class="choice-grid">' +
          opts.map(function (o) {
            var dis = state.blocked && o[0] !== 'ergo' && o[0] !== 'just';
            return '<button class="choice" data-wild="' + o[0] + '"' + (dis ? ' disabled' : '') + '>' + o[1] + '<span>' + o[2] + '</span></button>';
          }).join('') +
          '</div><p class="note">Un comodín nunca puede hacer de Falacia.</p><div class="actions"><button class="btn" data-act="cancel">Cancelar</button></div>';
        break;
      case 'teams':
        var isF = m.purpose === 'falacia';
        html = '<h2>' + (isF ? '⚡ Falacia: ¿contra qué equipo?' : '🛡 Justificación: ¿qué Falacia se anula?') + '</h2>' +
          '<p>' + (isF ? 'El equipo elegido no podrá poner cartas en la demostración durante sus 3 próximos turnos. El otro equipo de su variable sigue jugando con normalidad.'
            : 'El equipo que tiene la Falacia la anula con su Justificación y ya no podrá recibir más Falacias en esta ronda. Si no es su turno, no gasta jugada del equipo que está jugando.') + '</p>' +
          '<div class="choice-grid">';
        for (var i = 0; i < NUM_TEAMS; i++) {
          var t = state.teams[i];
          if (!isF && t.fallacy <= 0) continue;
          var tag = t.fallacy > 0 ? '⚡ Falacia (' + t.fallacy + ')' : t.immune ? '🛡 Justificado' : i === state.current ? 'juega ahora' : '';
          html += '<button class="team-choice bg-' + teamVar(i) + '" data-team="' + i + '">Equipo ' + (i + 1) + ' · ' + teamVar(i) + '<small>' + tag + '</small></button>';
        }
        html += '</div><div class="actions"><button class="btn" data-act="cancel">Cancelar</button></div>';
        break;
      case 'confirmErgo':
        html = '<h2>∴ ¿Jugar Ergo?</h2><p>Ergo cierra la ronda. Solo se puede jugar si las cuatro variables (A, B, C y D) están en la demostración y todas las premisas están completas.</p>' +
          '<div class="actions"><button class="btn" data-act="cancel">Cancelar</button><button class="btn btn-accent" data-act="ergo">¡Ergo!</button></div>';
        break;
      case 'confirm':
        html = '<h2>' + esc(m.title) + '</h2><p>' + esc(m.text) + '</p><div class="actions"><button class="btn" data-act="cancel">Cancelar</button>' +
          '<button class="btn btn-accent" data-act="confirm">' + esc(m.ok) + '</button></div>';
        break;
      case 'rules':
        html = rulesHTML();
        break;
      case 'result':
        html = resultHTML(state.result, false) +
          '<div class="actions"><button class="btn" data-act="undo">Deshacer</button><button class="btn" data-act="finish">Finalizar partida</button>' +
          '<button class="btn btn-accent" data-act="next">Empezar la ronda ' + (state.round + 1) + '</button></div>';
        break;
      case 'final':
        html = finalHTML();
        break;
    }
    var modal = $('modal');
    modal.className = cls;
    modal.innerHTML = html;
    modal.scrollTop = 0;
    $('modalBackdrop').hidden = false;
  }

  function reasonText(res) {
    if (res.reason === 'ergo') return 'El ' + teamFull(res.team) + ' ha jugado Ergo.';
    if (res.reason === 'mazo') return 'Se ha acabado el mazo.';
    return 'Se ha finalizado la partida a mitad de ronda.';
  }

  function resultHTML(res, compact) {
    if (!res) return '';
    var h = '<h2>' + (compact ? 'Última ronda' : 'Fin de la ronda ' + res.round) + '</h2><p>' + esc(reasonText(res)) + '</p>';
    if (!res.wellFormed) {
      return h + '<div class="rule-box">La demostración no está bien formada, así que esta ronda no puntúa. ' + esc(res.problem) + '</div>';
    }
    var rep = res.report;
    h += '<h3>Premisas</h3><table class="prem-list">' + rep.premises.map(function (p, i) {
      return '<tr><td>' + (i + 1) + '.</td><td class="f">' + esc(p) + '</td><td class="note">cartas: ' + esc(res.rowsText[i]) + '</td></tr>';
    }).join('') + '</table>' +
      '<p class="note">Las premisas se leen con la prioridad de Ergo (ENTONCES une más que O, y O más que Y); aquí se han escrito con todos los paréntesis.</p>';

    if (rep.paradox) {
      h += '<h3>¡Paradoja!</h3><div class="rule-box">Las premisas no pueden ser verdaderas a la vez' +
        (rep.paradoxSteps && rep.paradoxSteps.v ? ': la variable <b>' + rep.paradoxSteps.v + '</b> sale demostrada y refutada a la vez' : '') +
        '. Nadie puntúa en esta ronda.</div>';
      if (rep.paradoxSteps) h += deductionTable(rep.paradoxSteps.steps);
      return h;
    }
    h += '<h3>¿Qué queda probado?</h3><div class="result-grid">';
    L.VARS.forEach(function (v) {
      var r = rep.vars[v];
      var verdict = r.provenTrue ? '✓ probada (verdadera)' : r.provenFalse ? '✗ refutada (falsa)' : 'ni probada ni refutada';
      h += '<div class="result-var bg-' + v + (r.provenTrue ? '' : ' dim') + '"><div class="letter">' + v + '</div><div class="verdict">' + verdict + '</div></div>';
    });
    h += '</div>';
    if (rep.steps.length) {
      h += '<h3>Deducción</h3>' + deductionTable(rep.steps);
    }
    L.VARS.forEach(function (v) {
      var r = rep.vars[v];
      if (!r.method) return;
      var what = r.provenTrue ? '<b class="fg-' + v + '">' + v + '</b>' : '<b class="fg-' + v + '">~' + v + '</b>';
      if (r.method === 'premise') h += '<p class="why">' + what + ' es directamente la premisa ' + r.line + '.</p>';
      else if (r.method === 'rules') h += '<p class="why">' + what + ' se obtiene en la línea ' + r.line + '.</p>';
      else {
        h += '<p class="why">' + what + ' se sigue de las premisas, pero con un razonamiento más largo que las reglas del juego. ' +
          'Comprobación con la tabla de verdad: en todos los casos en que las premisas son verdaderas, ' + v + ' es ' + (r.provenTrue ? 'verdadera' : 'falsa') + ':</p>' +
          '<p class="note">' + r.table.map(esc).join(' &nbsp;|&nbsp; ') + '</p>';
      }
    });
    if (rep.winners.length) {
      h += '<div class="big-winner">' + rep.winners.map(function (v) { return '<b class="fg-' + v + '">' + v + '</b>'; }).join(' y ') +
        ' +' + rep.points + ' puntos <span class="note">(1 por cada carta de la demostración)</span></div>';
    } else {
      h += '<div class="big-winner">Ninguna variable queda probada: nadie puntúa.</div>';
    }
    return h;
  }

  function deductionTable(steps) {
    return '<table class="deduction">' + steps.map(function (s) {
      return '<tr><td>' + s.n + '.</td><td class="f">' + esc(s.text) + '</td><td class="j">' + esc(s.rule) + ' (' + esc(s.short) + ') ' + s.refs.join(', ') + '</td></tr>';
    }).join('') + '</table>';
  }

  function finalHTML() {
    var max = Math.max.apply(null, L.VARS.map(function (v) { return state.scores[v]; }));
    var win = L.VARS.filter(function (v) { return state.scores[v] === max; });
    var h = '<h2>🏆 Fin de la partida</h2>';
    if (max === 0) h += '<div class="big-winner">Nadie ha conseguido puntos todavía.</div>';
    else if (win.length === 1) h += '<div class="big-winner">¡Gana la variable <b class="fg-' + win[0] + '">' + win[0] + '</b> con ' + max + ' puntos!</div>';
    else h += '<div class="big-winner">¡Empate entre ' + win.map(function (v) { return '<b class="fg-' + v + '">' + v + '</b>'; }).join(' y ') + ' con ' + max + ' puntos!</div>';
    h += '<div class="result-grid">' + L.VARS.map(function (v) {
      return '<div class="result-var bg-' + v + (win.indexOf(v) >= 0 && max > 0 ? '' : ' dim') + '"><div class="letter">' + v + '</div><div class="verdict">' + state.scores[v] + ' puntos</div></div>';
    }).join('') + '</div><p class="note" style="text-align:center">Los puntos son de cada variable: los dos equipos de la misma letra han jugado juntos.</p>';
    if (state.result && state.result.reason === 'final') h += resultHTML(state.result, true);
    h += '<div class="actions"><button class="btn" data-act="undo">Deshacer</button><button class="btn btn-accent" data-act="newgame">Nueva partida</button></div>';
    return h;
  }

  function rulesHTML() {
    return '<h2>📜 Reglas rápidas</h2>' +
      '<h3>En cada turno</h3><ul class="rules-cols">' +
      '<li>Cada equipo roba 2 cartas físicas y juega 2: tocad el montón de la carta y después dónde va. Si no queréis o no podéis colocarla, pulsad <b>Descartar</b>.</li>' +
      '<li>Se iluminan todas las posiciones. Si la carta va a un sitio incorrecto, vuelve a la mano y el equipo pierde el turno.</li>' +
      '<li>Los equipos 1 y 5 juegan por A, 2 y 6 por B, 3 y 7 por C, 4 y 8 por D. Los puntos son de la variable.</li>' +
      '<li>La ronda acaba con una carta Ergo (tienen que estar A, B, C y D y todas las premisas completas) o cuando se acaba el mazo.</li></ul>' +
      '<h3>Sintaxis</h3><ul class="rules-cols">' +
      '<li>Como máximo 4 premisas.</li>' +
      '<li>No puede haber dos variables juntas ni dos operadores juntos.</li>' +
      '<li>Cada operador (Y •, O ∨, ENTONCES ⊃) une dos variables.</li>' +
      '<li>El NO (~) va delante de una variable o de “(”. Doble negación solo así: ~(~B).</li>' +
      '<li>Los paréntesis se juegan de dos en dos (ocupan las dos jugadas del turno) y no pueden quedar vacíos.</li>' +
      '<li>Se pueden meter cartas entre otras ya colocadas.</li>' +
      '<li>Prioridad: ENTONCES une más que O, y O más que Y. A • B ⊃ C ∨ D se lee A • ((B ⊃ C) ∨ D).</li></ul>' +
      '<h3>Cartas especiales</h3><ul class="rules-cols">' +
      '<li><b>Tabula Rasa</b>: quita una carta de la demostración (vuelve al mazo). Si la premisa queda mal, la siguiente carta tiene que arreglarla. Un paréntesis sale con su pareja.</li>' +
      '<li><b>Revolución</b>: intercambia dos variables o dos operadores.</li>' +
      '<li><b>Falacia</b>: contra un equipo, que no puede poner cartas en la demostración en sus 3 próximos turnos.</li>' +
      '<li><b>Justificación</b>: anula una Falacia; ese equipo ya no puede recibir más Falacias en la ronda.</li>' +
      '<li><b>Comodines</b>: valen como variable u operador (o NO), y también como Ergo o Justificación. Nunca como Falacia.</li></ul>' +
      '<h3>Reglas lógicas para la deducción</h3><ul class="rules-cols">' +
      '<li>Modus ponens: A ⊃ B, A ⊢ B</li><li>Modus tollens: A ⊃ B, ~B ⊢ ~A</li>' +
      '<li>Silogismo disyuntivo: A ∨ B, ~A ⊢ B</li><li>Silogismo hipotético: A ⊃ B, B ⊃ C ⊢ A ⊃ C</li>' +
      '<li>Simplificación: A • B ⊢ A</li><li>Doble negación: ~(~A) ⊢ A</li>' +
      '<li>De Morgan: ~(A ∨ B) ≡ ~A • ~B; ~(A • B) ≡ ~A ∨ ~B</li><li>Idempotencia: A ∨ A ⊢ A</li>' +
      '<li>Absorción: A ∨ (A • B) ⊢ A</li><li>Dilema constructivo: A ∨ B, A ⊃ C, B ⊃ C ⊢ C</li></ul>' +
      '<p class="note">Una variable probada gana 1 punto por cada carta de la demostración. Si una variable sale probada y refutada a la vez hay paradoja y nadie puntúa.</p>' +
      '<div class="actions"><button class="btn btn-accent" data-act="close">Cerrar</button></div>';
  }

  /* ================= Mensajes breves ================= */
  var toastTimer = null;
  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || 3500);
  }

  /* ================= Eventos ================= */
  function closest(el, attr) {
    while (el && el !== document) {
      if (el.hasAttribute && el.hasAttribute(attr)) return el;
      el = el.parentNode;
    }
    return null;
  }

  document.addEventListener('click', function (e) {
    var el;
    if ((el = closest(e.target, 'data-pile'))) return tapPile(el.getAttribute('data-pile'));
    if ((el = closest(e.target, 'data-discard'))) {
      if (state.phase !== 'play') return;
      ui.sel = null;
      return discard(el.getAttribute('data-discard'));
    }
    if ((el = closest(e.target, 'data-gap'))) {
      var g = el.getAttribute('data-gap').split(',').map(Number);
      return tapGap(g[0], g[1]);
    }
    if ((el = closest(e.target, 'data-card'))) {
      var c = el.getAttribute('data-card').split(',').map(Number);
      return tapCard(c[0], c[1]);
    }
    if ((el = closest(e.target, 'data-wild'))) return chooseWild(ui.modal.pile, el.getAttribute('data-wild'));
    if ((el = closest(e.target, 'data-team'))) {
      var team = Number(el.getAttribute('data-team'));
      var sel = ui.sel, purpose = ui.modal.purpose;
      ui.modal = null;
      if (purpose === 'falacia') return playFallacy(team);
      return playJustification(sel.pile, team);
    }
    if ((el = closest(e.target, 'data-act'))) {
      var a = el.getAttribute('data-act');
      var m = ui.modal;
      if (a === 'close') { ui.modal = null; render(); }
      else if (a === 'cancel') { ui.modal = null; ui.sel = null; render(); }
      else if (a === 'undo') { ui.modal = null; undo(); }
      else if (a === 'ergo') { var pile = m.pile; ui.modal = null; playErgo(pile); }
      else if (a === 'confirm') { ui.modal = null; m.onOk(); }
      else if (a === 'next') nextRound();
      else if (a === 'finish') askFinish();
      else if (a === 'newgame') { history = []; state = newGameState(); ui = { sel: null, modal: null }; save(); render(); }
      return;
    }
  });

  function askFinish() {
    ui.modal = {
      type: 'confirm', title: 'Finalizar partida',
      text: state.phase === 'play' && proofCardCount()
        ? 'Se evaluará la demostración tal como está: si está bien formada puntúa como si se jugara Ergo; si está incompleta, esta ronda no puntúa. Después se declarará la variable ganadora.'
        : 'Se calculará la puntuación final y se declarará la variable ganadora.',
      ok: 'Finalizar', onOk: finishGame
    };
    render();
  }

  $('btnUndo').addEventListener('click', undo);
  $('btnCancel').addEventListener('click', function () { ui.sel = null; render(); });
  $('btnRules').addEventListener('click', function () { ui.modal = { type: 'rules' }; render(); });
  $('btnFinish').addEventListener('click', function () { if (state.phase !== 'gameOver') askFinish(); });
  $('btnNew').addEventListener('click', function () {
    ui.modal = {
      type: 'confirm', title: 'Nueva partida', text: 'Se borrarán los puntos y la partida actual.', ok: 'Empezar de cero',
      onOk: function () { history = []; state = newGameState(); ui = { sel: null, modal: null }; save(); render(); }
    };
    render();
  });
  $('btnEndTurn').addEventListener('click', function () {
    if (state.phase !== 'play') return;
    act(function () {
      log(teamName(state.current) + ' termina su turno.');
      endTurn();
    });
  });
  $('btnDeckOut').addEventListener('click', function () {
    if (state.phase !== 'play') return;
    ui.modal = {
      type: 'confirm', title: 'Se acabó el mazo',
      text: 'La ronda termina cuando se roba la última carta del mazo y acaba ese turno. ¿Cerramos la ronda y evaluamos la demostración? Si alguna premisa está incompleta, la ronda no puntúa.',
      ok: 'Cerrar ronda', onOk: function () { act(function () { log('Se acaba el mazo.'); closeRound('mazo'); }); }
    };
    render();
  });
  $('btnFull').addEventListener('click', function () {
    var d = document.documentElement;
    if (!document.fullscreenElement) { (d.requestFullscreen || d.webkitRequestFullscreen || function () {}).call(d); }
    else { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
  });
  window.addEventListener('resize', function () { renderBoard(); renderWheel(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { ui.sel = null; if (ui.modal && ui.modal.type !== 'penalty') ui.modal = null; render(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
  });

  /* ================= Arranque ================= */
  if (!load()) state = newGameState();
  render();
  // Volver a calcular tamaños cuando carguen las fuentes
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);

  // Para pruebas desde la consola
  window.ErgoApp = { get state() { return state; }, undo: undo };
})();
