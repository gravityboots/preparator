/* CN Units 1–2 calculators (delay, queuing, utilisation, checksum, P2P); each returns early when its inputs are missing */
(function () {
  function $(id) { return document.getElementById(id); }
  function num(v) { var x = parseFloat(String(v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }
  function sig(x, n) {
    if (!isFinite(x)) return '—'; if (x === 0) return '0';
    if (Math.abs(x) >= 1e7 || Math.abs(x) < 1e-3) { var p = x.toExponential(n - 1).split('e'); return (+p[0]) + ' × 10<sup>' + (+p[1]) + '</sup>'; }
    return String(+x.toPrecision(n));
  }
  function t(sec) {
    if (!isFinite(sec)) return '—';
    var a = Math.abs(sec);
    if (a === 0) return '0 s';
    if (a >= 86400 * 2) return sig(sec, 4) + ' s (' + sig(sec / 86400, 3) + ' days)';
    if (a >= 3600) return sig(sec, 4) + ' s (' + sig(sec / 3600, 3) + ' h)';
    if (a >= 1) return sig(sec, 4) + ' s';
    if (a >= 1e-3) return sig(sec * 1e3, 4) + ' ms';
    if (a >= 1e-6) return sig(sec * 1e6, 4) + ' µs';
    return sig(sec * 1e9, 4) + ' ns';
  }
  function bits(b) { if (!isFinite(b)) return '—'; if (b >= 1e9) return sig(b, 4) + ' bits (' + sig(b / 1e9, 4) + ' Gb)'; if (b >= 1e6) return sig(b, 4) + ' bits (' + sig(b / 1e6, 4) + ' Mb)'; return sig(b, 4) + ' bits'; }
  function kv(rows) { return '<dl class="kv">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'; }
  function watch(ids, fn) { if (!ids.every(function (id) { return $(id); })) return; ids.forEach(function (id) { var el = $(id); el.addEventListener('input', fn); el.addEventListener('change', fn); }); fn(); }

  // ---------- delay ----------
  watch(['dL', 'dLu', 'dR', 'dRu', 'dD', 'dDu', 'dS', 'dN', 'dPQ'], function () {
    var L = num($('dL').value) * num($('dLu').value), R = num($('dR').value) * num($('dRu').value);
    var d = num($('dD').value) * num($('dDu').value), s = num($('dS').value), N = Math.max(1, Math.round(num($('dN').value) || 1));
    var pq = (num($('dPQ').value) || 0) / 1000;
    var out = $('dOut');
    if (!(L > 0) || !(R > 0) || !(s > 0) || !(d >= 0)) { out.innerHTML = '<p class="warnline">L, R and s must be positive and d at least 0.</p>'; return; }
    var tr = L / R, pr = d / s, hop = tr + pr + pq;
    out.innerHTML = kv([
      ['L in bits', sig(L, 6)], ['R in bps', sig(R, 6)],
      ['d<sub>trans</sub> = L/R', '<b>' + t(tr) + '</b>'], ['d<sub>prop</sub> = d/s', '<b>' + t(pr) + '</b>'],
      ['one link', t(hop)], ['end-to-end, ' + N + ' link' + (N > 1 ? 's' : ''), '<b>' + t(N * hop) + '</b>'],
      ['bandwidth-delay R·d<sub>prop</sub>', bits(R * pr)], ['bit width s/R', sig(s / R, 4) + ' m'],
      ['packets per second R/L', sig(R / L, 5)], ['d<sub>prop</sub> vs d<sub>trans</sub>', pr > tr ? 'propagation larger: first bit still in flight when last bit leaves' : (pr < tr ? 'transmission larger: first bit arrives before last bit leaves' : 'equal')]
    ]);
  });

  // ---------- queuing ----------
  watch(['qR', 'qL', 'qA'], function () {
    var R = num($('qR').value), L = num($('qL').value), a = num($('qA').value), out = $('qOut');
    if (!(R > 0) || !(L > 0) || !(a >= 0)) { out.innerHTML = '<p class="warnline">Enter positive R and L and a non-negative a.</p>'; return; }
    var I = L * a / R;
    if (I >= 1) { out.innerHTML = kv([['I = La/R', '<b>' + sig(I, 4) + '</b>']]) + '<p class="warnline">I ≥ 1: arrivals exceed the link rate, so the average queuing delay grows without bound.</p>'; return; }
    var q = I * L / (R * (1 - I));
    out.innerHTML = kv([['I = La/R', '<b>' + sig(I, 4) + '</b>'], ['L/R', t(L / R)], ['queuing delay IL/(R(1−I))', '<b>' + t(q) + '</b>'], ['in ms', sig(q * 1000, 4) + ' ms'], ['verdict', I < 0.1 ? 'light load, small delay' : (I < 0.7 ? 'moderate load' : 'heavy load, delay climbing fast')]]);
  });

  // ---------- utilisation ----------
  watch(['uR', 'uRu', 'uL', 'uT', 'uN'], function () {
    var R = num($('uR').value) * num($('uRu').value), L = num($('uL').value), RTT = num($('uT').value) / 1000, N = Math.max(1, Math.round(num($('uN').value) || 1)), out = $('uOut');
    if (!(R > 0) || !(L > 0) || !(RTT >= 0)) { out.innerHTML = '<p class="warnline">Enter a positive rate and packet size, and an RTT (round-trip time) of at least 0.</p>'; return; }
    var tr = L / R, U = Math.min(1, N * tr / (RTT + tr)), need = Math.ceil((RTT + tr) / tr);
    out.innerHTML = kv([['L/R', t(tr)], ['RTT + L/R', t(RTT + tr)], ['utilisation U', '<b>' + sig(U, 4) + '</b>' + (N * tr / (RTT + tr) > 1 ? ' (capped at 1)' : '')], ['effective throughput U·R', sig(U * R / 1e6, 4) + ' Mbps'], ['window for U = 1', need + ' packets']]);
  });

  // ---------- checksum ----------
  function b16(x) { var s = (x >>> 0).toString(2); while (s.length < 16) s = '0' + s; return s.replace(/(.{4})(?=.)/g, '$1 '); }
  watch(['cWords'], function () {
    var lines = $('cWords').value.split(/\n+/).map(function (s) { return s.trim().replace(/\s+/g, ''); }).filter(Boolean), out = $('cOut'), words = [];
    for (var i = 0; i < lines.length; i++) {
      var s = lines[i], v;
      if (/^0x[0-9a-f]{1,4}$/i.test(s)) v = parseInt(s, 16);
      else if (/^[01]{1,16}$/.test(s)) v = parseInt(s, 2);
      else { out.innerHTML = '<p class="warnline">Line ' + (i + 1) + ' isn\'t a 16-bit binary word or a hex value like 0xE666.</p>'; return; }
      words.push(v);
    }
    if (!words.length) { out.innerHTML = '<p class="warnline">Enter at least one word.</p>'; return; }
    var sum = 0, steps = '  ' + b16(words[0]) + '\n';
    sum = words[0];
    for (var k = 1; k < words.length; k++) {
      var raw = sum + words[k];
      steps += '+ ' + b16(words[k]) + '\n';
      if (raw > 0xFFFF) { steps += '= 1 ' + b16(raw & 0xFFFF) + '   carry out → wrap around\n'; raw = (raw & 0xFFFF) + 1; }
      sum = raw;
      steps += '= ' + b16(sum) + '\n';
    }
    var cs = (~sum) & 0xFFFF;
    out.innerHTML = '<pre class="m">' + steps + '\nchecksum = flip bits\n  ' + b16(cs) + '</pre>' + kv([['sum', '0x' + sum.toString(16).toUpperCase().padStart(4, '0')], ['checksum', '<b>' + b16(cs) + '</b> (0x' + cs.toString(16).toUpperCase().padStart(4, '0') + ')'], ['receiver check', 'sum + checksum = ' + b16((sum + cs) & 0xFFFF)]]);
  });

  // ---------- P2P ----------
  watch(['pF', 'pUs', 'pU', 'pD', 'pN'], function () {
    var F = num($('pF').value), us = num($('pUs').value), u = num($('pU').value), d = num($('pD').value), N = num($('pN').value), out = $('pOut');
    if (!(F > 0) || !(us > 0) || !(u >= 0) || !(d > 0) || !(N >= 1)) { out.innerHTML = '<p class="warnline">All values must be positive (peer upload may be 0).</p>'; return; }
    var a = N * F / us, b = F / d, c = F / us, e = N * F / (us + N * u);
    var cs = Math.max(a, b), p2p = Math.max(c, b, e);
    out.innerHTML = kv([['NF/u<sub>s</sub>', t(a)], ['F/d<sub>min</sub>', t(b)], ['client-server D<sub>cs</sub>', '<b>' + t(cs) + '</b>'], ['F/u<sub>s</sub>', t(c)], ['NF/(u<sub>s</sub> + Nu)', t(e)], ['P2P D<sub>P2P</sub>', '<b>' + t(p2p) + '</b>'], ['P2P is faster by', sig(cs / p2p, 3) + '×']]);
  });

  })();
