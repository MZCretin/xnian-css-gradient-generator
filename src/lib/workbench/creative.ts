import { setup, el } from './ui';
function copyField(ui: ReturnType<typeof setup>) {
  const { preview, t, button, links } = ui;
  const field = el('textarea', el('label', preview, t.result));
  field.readOnly = true;
  return (value: string) => {
    field.value = value;
    if (!value) return;
    const copy = button(
      t.copy,
      async () => {
        try {
          await navigator.clipboard.writeText(value);
          copy.textContent = t.copied;
        } catch {
          field.focus();
          field.select();
        }
      },
      links,
    );
    ui.download(new Blob([value], { type: 'text/plain;charset=utf-8' }), 'result.txt');
  };
}
export function strings(kind: 'reverse' | 'repeat' | 'base64') {
  const ui = setup();
  const { t, select, input, panel, clear, fail, reset, live } = ui;
  const mode =
    kind === 'base64'
      ? select(t.actionMode, [t.encode, t.decode])
      : kind === 'reverse'
        ? select(t.actionMode, [t.characters, t.words, t.rows])
        : null;
  const count = kind === 'repeat' ? input(t.count, '5') : null;
  const delimiter = count ? select(t.separator, [t.space, t.newline, t.none, ', ']) : null;
  const source = el('textarea', el('label', panel, t.source));
  source.defaultValue = 'Hello 🌍';
  source.maxLength = 50000;
  const show = copyField(ui);
  function update() {
    clear();
    show('');
    const v = source.value;
    if (!v) return;
    if (count && delimiter) {
      const n = count.valueAsNumber;
      if (!Number.isInteger(n) || n < 1 || n > 10000 || (v.length + 2) * n > 1000000) return fail();
      show(Array(n).fill(v).join([' ', '\n', '', ', '][delimiter.selectedIndex]));
    } else if (kind === 'reverse') {
      if (mode?.selectedIndex === 2) show(v.split('\n').reverse().join('\n'));
      else if (mode?.selectedIndex === 1) show(v.trim().split(/\s+/).reverse().join(' '));
      else if (typeof Intl.Segmenter === 'function')
        show(
          Array.from(new Intl.Segmenter().segment(v), (part) => part.segment)
            .reverse()
            .join(''),
        );
      else show(Array.from(v).reverse().join(''));
    } else {
      try {
        if (mode?.selectedIndex) {
          const bytes = Uint8Array.from(atob(v), (c) => c.charCodeAt(0));
          show(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes));
        } else {
          let bytes = '';
          for (const c of new TextEncoder().encode(v)) bytes += String.fromCharCode(c);
          show(btoa(bytes));
        }
      } catch {
        fail();
      }
    }
  }
  reset(update);
  live(update);
}
export function design(kind: 'palette' | 'gradient') {
  const ui = setup();
  const { t, preview, input, button, line, reset, live, clear, fail } = ui;
  const colors = (
    kind === 'palette' ? ['#102635', '#206880', '#31a79f', '#77edd2', '#fff5c4'] : ['#2164cf', '#66e4c0']
  ).map((v, i) => {
    const row = line();
    return {
      pick: input(t.color + ' ' + (i + 1), v, 'color', row),
      lock: kind === 'palette' ? input(t.lock, '', 'checkbox', row) : null,
    };
  });
  const angle = kind === 'gradient' ? input(t.angle, '135') : null;
  const box = el('div', preview);
  box.style.cssText = 'display:flex;min-height:11rem;border-radius:1rem;overflow:hidden';
  const show = copyField(ui);
  function update() {
    clear();
    box.replaceChildren();
    box.style.background = '';
    const hex = colors.map((c) => c.pick.value.toUpperCase());
    if (angle) {
      if (!(Math.abs(angle.valueAsNumber) <= 360)) {
        show('');
        return fail();
      }
      const gradient = 'linear-gradient(' + angle.value + 'deg, ' + hex.join(', ') + ')';
      box.style.background = gradient;
      show('background: ' + gradient + ';');
    } else {
      for (const color of hex) el('div', box).style.cssText = 'flex:1;background:' + color;
      show(hex.map((v, i) => '--color-' + (i + 1) + ': ' + v + ';').join('\n'));
    }
  }
  button(t.random, () => {
    for (const { pick, lock } of colors)
      if (!lock?.checked)
        pick.value =
          '#' +
          Math.floor(Math.random() * 16777216)
            .toString(16)
            .padStart(6, '0');
    update();
  });
  reset(update);
  live(update);
}
