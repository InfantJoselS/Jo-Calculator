let expr = '';
let justEvaled = false;

const exprEl = document.getElementById('expr');
const valEl  = document.getElementById('val');

// --- Pop animation on display ---
function popAnim() {
  valEl.classList.remove('pop');
  void valEl.offsetWidth; // force reflow so animation restarts
  valEl.classList.add('pop');
}

// --- Update what's shown on screen ---
function updateDisplay(show, exprStr) {
  valEl.textContent  = show;
  exprEl.textContent = exprStr || '';
  popAnim();
}

// --- Safely calculate the expression string ---
function safeEval(str) {
  const s = str
    .replace(/÷/g, '/')
    .replace(/×/g, '*')
    .replace(/−/g, '-');

  try {
    const result = Function('"use strict"; return (' + s + ')')();
    if (!isFinite(result)) return 'Error';
    return String(parseFloat(result.toPrecision(12)));
  } catch (e) {
    return 'Error';
  }
}

// --- Ripple effect on click ---
function addRipple(btn, e) {
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width  = size + 'px';
  ripple.style.height = size + 'px';
  ripple.style.left   = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top    = (e.clientY - rect.top  - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
}

// --- Handle all button clicks ---
document.querySelectorAll('button').forEach(function(btn) {
  btn.addEventListener('click', function(e) {
    addRipple(this, e);

    const action = this.dataset.action;
    const val    = this.dataset.val;

    if (action === 'clear') {
      expr = '';
      justEvaled = false;
      updateDisplay('0', '');

    } else if (action === 'del') {
      if (justEvaled) { expr = ''; justEvaled = false; updateDisplay('0', ''); return; }
      expr = expr.slice(0, -1);
      updateDisplay(expr || '0', '');

    } else if (action === 'num') {
      if (justEvaled && !isNaN(val)) { expr = val; justEvaled = false; }
      else { justEvaled = false; expr += val; }
      updateDisplay(expr, '');

    } else if (action === 'op') {
      justEvaled = false;
      const operators = ['÷', '×', '−', '+', '%'];
      if (operators.includes(expr.slice(-1))) expr = expr.slice(0, -1);
      expr += val;
      updateDisplay(expr, '');

    } else if (action === 'eq') {
      if (!expr || expr === '−') return;
      const result = safeEval(expr);
      updateDisplay(result, expr + ' =');
      expr = result === 'Error' ? '' : result;
      justEvaled = true;
    }
  });
});

// --- Keyboard support ---
document.addEventListener('keydown', function(e) {
  const map = {
    '0':'0', '1':'1', '2':'2', '3':'3', '4':'4',
    '5':'5', '6':'6', '7':'7', '8':'8', '9':'9',
    '.':'.', '+':'+', '-':'−', '*':'×', '/':'÷',
    '%':'%', 'Enter':'=', '=':'=',
    'Backspace':'del', 'Escape':'clear'
  };

  const key = map[e.key];
  if (!key) return;

  let selector;
  if (key === 'del')   selector = '[data-action="del"]';
  else if (key === 'clear') selector = '[data-action="clear"]';
  else if (key === '=')     selector = '[data-action="eq"]';
  else                      selector = `[data-val="${key}"]`;

  const btn = document.querySelector(selector);
  if (btn) btn.click();
});