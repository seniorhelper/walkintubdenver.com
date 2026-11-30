/* Photo checklist builder for a walk-in tub quote from photos.
   Runs entirely in the browser. Nothing typed or checked here is sent anywhere. */
(function () {
  'use strict';
  var root = document.getElementById('pc-tool');
  if (!root) return;

  var SHOTS = {
    whole: 'The whole tub or shower, straight on, with some wall and floor in the frame',
    drain: 'Close-up of the faucet and drain end (shows left or right drain)',
    far: 'The opposite end of the tub (windows, niches, towel bars)',
    walls: 'A corner where the wall surround meets the tub (tile, panels or one-piece)',
    showerfloor: 'The shower floor and curb, with a tape measure across the curb height',
    floor: 'The floor in front of the tub or shower, including the toilet and vanity',
    door: 'The bathroom door fully open, tape measure across the inside of the frame',
    path: 'The path from your front door to the bathroom: one photo at every turn and doorway',
    stairsDown: 'The stairs to the bathroom from the bottom, including the landing',
    stairsUp: 'The stairs from the top, showing the turn into the hallway',
    below: 'The space below the bathroom (unfinished basement ceiling or crawlspace access)',
    entry: 'The building entry, elevator or stairwell, and your unit door',
    heater: 'The label on your water heater (tank size in gallons and fuel type)',
    panel: 'Your electrical panel with the door open and breaker labels readable'
  };

  var Q = [
    { id: 'pc-project', label: 'What is being replaced?', opts: [
      ['tub', 'A standard bathtub'], ['shower', 'A stand-up shower'], ['unsure', 'Not sure yet, or both are options']] },
    { id: 'pc-home', label: 'How do you reach the bathroom from the front door?', opts: [
      ['level', 'Same floor, no stairs'], ['half', 'Half flight of stairs (split-level or bi-level)'],
      ['full', 'A full flight of stairs (upstairs or basement bath)'], ['condo', 'Condo or apartment building']] },
    { id: 'pc-jets', label: 'Are you interested in jets or a heated seat?', opts: [
      ['no', 'No, a soaking tub or shower is fine'], ['yes', 'Yes, or maybe']] }
  ];

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text) e.textContent = text;
    return e;
  }

  var form = el('div', { 'class': 'pc-qs' });
  Q.forEach(function (q) {
    var fs = el('fieldset', { 'class': 'pc-fs' });
    fs.appendChild(el('legend', null, q.label));
    q.opts.forEach(function (o, i) {
      var id = q.id + '-' + o[0];
      var wrap = el('div', { 'class': 'pc-opt' });
      var inp = el('input', { type: 'radio', name: q.id, id: id, value: o[0] });
      if (i === 0) inp.checked = true;
      wrap.appendChild(inp);
      wrap.appendChild(el('label', { 'for': id }, o[1]));
      fs.appendChild(wrap);
    });
    form.appendChild(fs);
  });
  root.appendChild(form);

  var status = el('p', { 'class': 'pc-status', 'aria-live': 'polite' });
  var list = el('ol', { 'class': 'pc-list' });
  var actions = el('div', { 'class': 'pc-actions' });
  var copyBtn = el('button', { type: 'button', 'class': 'btn btn-line' }, 'Copy my list');
  var printBtn = el('button', { type: 'button', 'class': 'btn btn-line' }, 'Print my list');
  var resetBtn = el('button', { type: 'button', 'class': 'btn btn-line' }, 'Clear checkmarks');
  actions.appendChild(copyBtn); actions.appendChild(printBtn); actions.appendChild(resetBtn);
  var h = el('h3', null, 'Your photo list');
  root.appendChild(h); root.appendChild(status); root.appendChild(list); root.appendChild(actions);
  root.appendChild(el('p', { 'class': 'pc-tip' }, 'When you are done, email the photos to sales@agingsafelybaths.com with your name and ZIP code, or send the quote form on this page and we will reply.'));

  function val(name) { var c = root.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; }

  function keys() {
    var p = val('pc-project'), home = val('pc-home'), jets = val('pc-jets');
    var k = ['whole', 'drain'];
    if (p !== 'shower') k.push('far');
    k.push('walls');
    if (p !== 'tub') k.push('showerfloor');
    k.push('floor', 'door', 'path');
    if (home === 'half' || home === 'full') k.push('stairsDown', 'stairsUp');
    if (home === 'condo') k.push('entry');
    if (home !== 'condo') k.push('below');
    k.push('heater');
    if (jets === 'yes') k.push('panel');
    return k;
  }

  function update() {
    var done = list.querySelectorAll('input:checked').length;
    var total = list.querySelectorAll('input').length;
    status.textContent = done + ' of ' + total + ' photos checked off.' + (done === total && total ? ' Nice work, your photos are ready to send.' : '');
  }

  function render() {
    var kept = {};
    list.querySelectorAll('input:checked').forEach(function (c) { kept[c.value] = true; });
    list.innerHTML = '';
    keys().forEach(function (k, i) {
      var li = el('li');
      var id = 'pc-shot-' + k;
      var cb = el('input', { type: 'checkbox', id: id, value: k });
      if (kept[k]) cb.checked = true;
      cb.addEventListener('change', update);
      li.appendChild(cb);
      li.appendChild(el('label', { 'for': id }, SHOTS[k]));
      list.appendChild(li);
    });
    update();
  }

  function asText() {
    var out = ['Walk-in tub quote photo list'];
    keys().forEach(function (k, i) { out.push((i + 1) + '. ' + SHOTS[k]); });
    out.push('Also send: tub space length and depth (inches, rounded down) and the narrowest opening on the path.');
    out.push('Send to: sales@agingsafelybaths.com  |  Questions: 1-888-779-2284');
    return out.join('\n');
  }

  form.addEventListener('change', render);
  copyBtn.addEventListener('click', function () {
    var txt = asText();
    function ok() { status.textContent = 'List copied. Paste it into a note or a text to a family member.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(ok, function () { status.textContent = 'Copy did not work in this browser. Try Print instead.'; });
    } else { status.textContent = 'Copy is not available in this browser. Try Print instead.'; }
  });
  printBtn.addEventListener('click', function () { window.print(); });
  resetBtn.addEventListener('click', function () {
    list.querySelectorAll('input:checked').forEach(function (c) { c.checked = false; });
    update();
  });

  root.setAttribute('data-ready', '1');
  render();
})();
