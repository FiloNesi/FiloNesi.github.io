/* Ergo en clase · Motor lógico
 * - Comprobación de sintaxis de cada premisa (fila de cartas)
 * - Traducción a fórmulas (con la prioridad de Ergo: ENTONCES > O > Y)
 * - Cálculo de las variables probadas (tabla de verdad, 16 filas)
 * - Explicación al estilo de la deducción natural
 */
(function (root) {
  'use strict';

  var VARS = ['A', 'B', 'C', 'D'];
  var OP_SYM = { and: '•', or: '∨', imp: '⊃' };

  /* ---------- Sintaxis ---------- */
  // Tipos de carta colocada: V (variable), O (operador binario), N (NO), L "(", R ")"
  function isStarter(t) { return t.k === 'V' || t.k === 'N' || t.k === 'L'; }
  function isEnder(t) { return t.k === 'V' || t.k === 'R'; }

  var MSG = {
    varvar: 'Dos variables no pueden ir juntas: entre ellas tiene que haber un operador (Y, O, ENTONCES).',
    needOp: 'Entre dos expresiones (una variable, un NO o un paréntesis) tiene que haber un operador que las una.',
    opop: 'Dos operadores no pueden ir juntos.',
    notPlace: 'El NO solo puede ir justo delante de una variable o de un paréntesis de apertura.',
    doubleNeg: 'La doble negación solo se permite con paréntesis: ~(~B).',
    opJoin: 'Cada operador tiene que unir dos variables: no puede ir justo después de un NO o de “(”, ni justo antes de “)”.',
    emptyParen: 'Los paréntesis no pueden quedar vacíos.',
    parenOrder: 'Los paréntesis van por parejas: primero el de apertura y después el de cierre, en la misma premisa.'
  };

  // Devuelve {ok, complete, error, index}
  function checkRow(row) {
    var depth = 0;
    for (var i = 0; i < row.length; i++) {
      var a = row[i], b = row[i + 1];
      if (a.k === 'L') depth++;
      if (a.k === 'R') { depth--; if (depth < 0) return bad(MSG.parenOrder, i); }
      if (a.k === 'N' && (!b || (b.k !== 'V' && b.k !== 'L'))) {
        return bad(b && b.k === 'N' ? MSG.doubleNeg : MSG.notPlace, i);
      }
      if (!b) continue;
      if (isEnder(a) && isStarter(b)) return bad(a.k === 'V' && b.k === 'V' ? MSG.varvar : MSG.needOp, i);
      if (a.k === 'O' && b.k === 'O') return bad(MSG.opop, i);
      if ((a.k === 'O' && b.k === 'R') || (a.k === 'L' && b.k === 'O')) return bad(MSG.opJoin, i);
      if (a.k === 'L' && b.k === 'R') return bad(MSG.emptyParen, i);
    }
    if (depth !== 0) return bad(MSG.parenOrder, row.length - 1);
    var complete = row.length > 0 && row[0].k !== 'O' && row[row.length - 1].k !== 'O';
    return { ok: true, complete: complete };
    function bad(msg, idx) { return { ok: false, complete: false, error: msg, index: idx }; }
  }

  // Motivo por el que una premisa correcta está incompleta
  function incompleteReason(row) {
    if (!row.length) return '';
    if (row[0].k === 'O') return 'empieza por un operador que todavía no une dos variables';
    if (row[row.length - 1].k === 'O') return 'termina en un operador que todavía no une dos variables';
    return '';
  }

  /* ---------- Fórmulas ---------- */
  function V(v) { return { t: 'var', v: v }; }
  function Not(a) { return { t: 'not', a: a }; }
  function Bin(t, a, b) { return { t: t, a: a, b: b }; }

  // Fila completa -> fórmula. Prioridad Ergo: ⊃ une más que ∨, y ∨ más que •.
  function parseRow(row) {
    var i = 0;
    function peek() { return row[i]; }
    function parseAnd() {
      var f = parseOr();
      while (peek() && peek().k === 'O' && peek().v === 'and') { i++; f = Bin('and', f, parseOr()); }
      return f;
    }
    function parseOr() {
      var f = parseImp();
      while (peek() && peek().k === 'O' && peek().v === 'or') { i++; f = Bin('or', f, parseImp()); }
      return f;
    }
    function parseImp() {
      var f = parseUnary();
      if (peek() && peek().k === 'O' && peek().v === 'imp') { i++; f = Bin('imp', f, parseImp()); }
      return f;
    }
    function parseUnary() {
      var t = row[i++];
      if (!t) throw new Error('fin inesperado');
      if (t.k === 'N') return Not(parseUnary());
      if (t.k === 'V') return V(t.v);
      if (t.k === 'L') {
        var f = parseAnd();
        if (!row[i] || row[i].k !== 'R') throw new Error('falta )');
        i++;
        return f;
      }
      throw new Error('carta inesperada');
    }
    var f = parseAnd();
    if (i !== row.length) throw new Error('sobran cartas');
    return f;
  }

  // Texto con paréntesis explícitos (más claro para el alumnado)
  function str(f, top) {
    if (f.t === 'var') return f.v;
    if (f.t === 'not') return '~' + (f.a.t === 'var' || f.a.t === 'not' ? str(f.a) : str(f.a, false));
    var s = str(f.a, false) + ' ' + OP_SYM[f.t] + ' ' + str(f.b, false);
    return top === false ? '(' + s + ')' : s;
  }
  function key(f) { return str(f, false); }
  function eq(f, g) { return key(f) === key(g); }

  function evalF(f, env) {
    switch (f.t) {
      case 'var': return env[f.v];
      case 'not': return !evalF(f.a, env);
      case 'and': return evalF(f.a, env) && evalF(f.b, env);
      case 'or': return evalF(f.a, env) || evalF(f.b, env);
      case 'imp': return !evalF(f.a, env) || evalF(f.b, env);
    }
  }

  /* ---------- Motor de deducción (reglas del reglamento + simplificación) ---------- */
  var RULE = {
    prem: 'Premisa',
    simp: 'Simplificación',
    dn: 'Doble negación (involución)',
    dm: 'Leyes de De Morgan',
    nc: 'Negación del condicional',
    mp: 'Modus ponens',
    mt: 'Modus tollens',
    sd: 'Silogismo disyuntivo',
    sh: 'Silogismo hipotético',
    idem: 'Idempotencia',
    abs: 'Absorción',
    conj: 'Introducción de la conjunción',
    add: 'Adición',
    dc: 'Dilema constructivo (prueba por casos)'
  };
  var RULE_SHORT = { simp: 'Simp.', dn: 'DN', dm: 'DM', nc: 'NC', mp: 'MP', mt: 'MT', sd: 'SD', sh: 'SH', idem: 'Idem.', abs: 'Abs.', conj: 'Conj.', add: 'Ad.', dc: 'DC' };

  function deduce(premises) {
    var lines = [], index = {};
    var CAP = 400;
    function find(f) { var k = key(f); return k in index ? index[k] : -1; }
    function add(f, rule, refs) {
      var k = key(f);
      if (k in index || lines.length >= CAP) return false;
      index[k] = lines.length;
      lines.push({ f: f, k: k, rule: rule, refs: refs || [] });
      return true;
    }
    // línea que es la negación de f (o f es la negación de esa línea)
    function findCompl(f) {
      var j = find(Not(f));
      if (j >= 0) return j;
      if (f.t === 'not') return find(f.a);
      return -1;
    }
    function negOf(f) { return f.t === 'not' ? f.a : Not(f); }

    premises.forEach(function (p, n) { add(p, 'prem', [n]); });

    var changed = true, guard = 0;
    while (changed && guard++ < 30 && lines.length < CAP) {
      changed = false;
      for (var i = 0; i < lines.length; i++) {
        var f = lines[i].f, j;
        if (f.t === 'and') {
          if (add(f.a, 'simp', [i])) changed = true;
          if (add(f.b, 'simp', [i])) changed = true;
        } else if (f.t === 'or') {
          if (eq(f.a, f.b) && add(f.a, 'idem', [i])) changed = true;
          if (f.b.t === 'and' && (eq(f.b.a, f.a) || eq(f.b.b, f.a)) && add(f.a, 'abs', [i])) changed = true;
          if (f.a.t === 'and' && (eq(f.a.a, f.b) || eq(f.a.b, f.b)) && add(f.b, 'abs', [i])) changed = true;
          if ((j = findCompl(f.a)) >= 0 && add(f.b, 'sd', [i, j])) changed = true;
          if ((j = findCompl(f.b)) >= 0 && add(f.a, 'sd', [i, j])) changed = true;
          for (var q = 0; q < lines.length; q++) {
            var hq = lines[q].f;
            if (hq.t !== 'imp' || !eq(hq.a, f.a)) continue;
            var r2 = find(Bin('imp', f.b, hq.b));
            if (r2 >= 0 && add(hq.b, 'dc', [i, q, r2])) changed = true;
          }
        } else if (f.t === 'not') {
          var g = f.a;
          if (g.t === 'not' && add(g.a, 'dn', [i])) changed = true;
          if (g.t === 'or' && add(Bin('and', Not(g.a), Not(g.b)), 'dm', [i])) changed = true;
          if (g.t === 'and' && add(Bin('or', Not(g.a), Not(g.b)), 'dm', [i])) changed = true;
          if (g.t === 'imp' && add(Bin('and', g.a, Not(g.b)), 'nc', [i])) changed = true;
        } else if (f.t === 'imp') {
          var a = f.a, b = f.b;
          // Introducciones dirigidas al antecedente
          if (a.t === 'and' && find(a) < 0) {
            var x = find(a.a), y = find(a.b);
            if (x >= 0 && y >= 0 && add(a, 'conj', [x, y])) changed = true;
          }
          if (a.t === 'or' && find(a) < 0) {
            var z = find(a.a); if (z < 0) z = find(a.b);
            if (z >= 0 && add(a, 'add', [z])) changed = true;
          }
          if ((j = find(a)) >= 0 && add(b, 'mp', [i, j])) changed = true;
          if ((j = findCompl(b)) >= 0 && add(negOf(a), 'mt', [i, j])) changed = true;
          for (var m = 0; m < lines.length && lines.length < CAP; m++) {
            var h = lines[m].f;
            if (m !== i && h.t === 'imp' && eq(h.a, b) && !eq(a, h.b)) {
              if (add(Bin('imp', a, h.b), 'sh', [i, m])) changed = true;
            }
          }
        }
      }
    }
    return { lines: lines, find: find, findCompl: findCompl };
  }

  // Extrae solo las líneas necesarias para llegar a los objetivos, numeradas
  function trace(lines, targets) {
    var need = {};
    (function mark(list) {
      list.forEach(function (ix) {
        if (need[ix]) return;
        need[ix] = true;
        if (lines[ix].rule !== 'prem') mark(lines[ix].refs);
      });
    })(targets);
    var order = Object.keys(need).map(Number).sort(function (a, b) { return a - b; });
    // Las premisas conservan su número original
    var nPrem = lines.filter(function (l) { return l.rule === 'prem'; }).length;
    var num = {}, next = nPrem + 1;
    lines.forEach(function (l, ix) { if (l.rule === 'prem') num[ix] = l.refs[0] + 1; });
    order.forEach(function (ix) { if (lines[ix].rule !== 'prem') num[ix] = next++; });
    var steps = order.filter(function (ix) { return lines[ix].rule !== 'prem'; }).map(function (ix) {
      var l = lines[ix];
      return {
        n: num[ix],
        text: str(l.f),
        rule: RULE[l.rule],
        short: RULE_SHORT[l.rule],
        refs: l.refs.map(function (r) { return num[r]; })
      };
    });
    return { steps: steps, num: num };
  }

  /* ---------- Evaluación de la demostración ---------- */
  // rows: array de filas (solo las no vacías). Devuelve un informe completo.
  function evaluate(rows) {
    var premises = rows.map(parseRow);
    var envs = [];
    for (var m = 0; m < 16; m++) {
      var env = { A: !!(m & 8), B: !!(m & 4), C: !!(m & 2), D: !!(m & 1) };
      if (premises.every(function (p) { return evalF(p, env); })) envs.push(env);
    }
    var used = {};
    rows.forEach(function (r) { r.forEach(function (t) { if (t.k === 'V') used[t.v] = true; }); });
    var cards = rows.reduce(function (s, r) { return s + r.length; }, 0);
    var ded = deduce(premises);
    var report = {
      premises: premises.map(function (p) { return str(p); }),
      cards: cards,
      models: envs.length,
      paradox: envs.length === 0,
      vars: {},
      paradoxSteps: null
    };

    if (report.paradox) {
      // Buscar una variable demostrada y refutada a la vez
      var found = null;
      VARS.concat([]).some(function (v) {
        var p = ded.find(V(v)), q = ded.find(Not(V(v)));
        if (p >= 0 && q >= 0) { found = { v: v, p: p, q: q }; return true; }
        return false;
      });
      if (!found) {
        for (var i = 0; i < ded.lines.length; i++) {
          var c = ded.findCompl(ded.lines[i].f);
          if (c >= 0) { found = { v: null, p: i, q: c, f: str(ded.lines[i].f) }; break; }
        }
      }
      if (found) {
        var tr = trace(ded.lines, [found.p, found.q]);
        report.paradoxSteps = { v: found.v, f: found.f, steps: tr.steps, lineP: tr.num[found.p], lineQ: tr.num[found.q] };
      }
    }

    var targets = [];
    VARS.forEach(function (v) {
      var r = { inProof: !!used[v], provenTrue: false, provenFalse: false, method: null, line: null };
      if (!report.paradox) {
        r.provenTrue = envs.every(function (e) { return e[v]; });
        r.provenFalse = envs.every(function (e) { return !e[v]; });
        var target = r.provenTrue ? V(v) : r.provenFalse ? Not(V(v)) : null;
        if (target) {
          var ix = ded.find(target);
          if (ix >= 0) {
            r.method = ded.lines[ix].rule === 'prem' ? 'premise' : 'rules';
            r.ix = ix;
            targets.push(ix);
          } else {
            r.method = 'table';
            r.table = envs.map(function (e) {
              return VARS.map(function (x) { return x + ' = ' + (e[x] ? 'V' : 'F'); }).join(', ');
            });
          }
        }
      }
      report.vars[v] = r;
    });
    var all = trace(ded.lines, targets);
    report.steps = all.steps;
    VARS.forEach(function (v) {
      var r = report.vars[v];
      if (r.ix !== undefined) { r.line = all.num[r.ix]; delete r.ix; }
    });

    report.winners = report.paradox ? [] : VARS.filter(function (v) { return report.vars[v].provenTrue; });
    report.points = report.paradox ? 0 : cards;
    return report;
  }

  var api = {
    VARS: VARS, OP_SYM: OP_SYM, MSG: MSG,
    checkRow: checkRow, incompleteReason: incompleteReason,
    parseRow: parseRow, str: str, evaluate: evaluate, deduce: deduce
  };
  root.ErgoLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
