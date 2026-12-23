const drafts = new Map();

function read(key) {
  try { return sessionStorage.getItem(key) ?? drafts.get(key) ?? ''; }
  catch { return drafts.get(key) ?? ''; }
}

function save(key, value) {
  drafts.set(key, value);
  try { sessionStorage.setItem(key, value); } catch { /* In-memory fallback */ }
}

if (typeof customElements !== 'undefined' && !customElements.get('jh-short')) {
  customElements.define('jh-short', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const id = this.getAttribute('unit');
      const key = 'jh-short-v1:' + id;
      const root = this.attachShadow({mode:'open'});
      root.innerHTML = `
        <style>
          :host{display:block;margin:12px 0;line-height:1.7;font-size:1rem;overflow-wrap:anywhere}
          details{border:1px solid var(--line,#8baca1);border-radius:12px;padding:0 14px}
          summary{cursor:pointer;font-weight:700;padding:10px 0}
          details details{margin:10px 0}
          p{margin:0 0 12px}
          textarea,button{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px;padding:8px}
          textarea{display:block;width:100%;box-sizing:border-box;resize:vertical}
          button{cursor:pointer;margin:0 6px 10px 0}
          button[aria-pressed=true]{background:#193e35;color:#d6fa77}
          :focus-visible{outline:3px solid currentColor;outline-offset:2px}
          small{display:block;margin:6px 0}
        </style>
        <details><summary>短答挑戰 · <span></span></summary>
          <div role="status">題目載入中…</div>
          <section hidden>
            <p></p>
            <label>我的推理<textarea rows="3" maxlength="1500"></textarea></label>
            <small>草稿僅供本分頁使用，請自行對照解說。</small>
            <details><summary>給我一點提示</summary><p></p></details>
            <details><summary>看參考解說與自評</summary><p></p>
              <button type="button">還要再練</button><button type="button">能說明理由</button>
              <div aria-live="polite"></div>
            </details>
          </section>
        </details>`;
      const box = root.querySelector('details');
      const field = root.querySelector('textarea');
      const buttons = [...root.querySelectorAll('button')];
      const state = key + ':rating';
      function rate(value) {
        root.querySelector('span').textContent = value || '先想再看解說';
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b.textContent === value)));
        root.querySelector('[aria-live]').textContent = value === '還要再練' ?
          '找出和解說不同的一步，收起解說後再試一次。' :
          value ? '明天再試著不看提示說一次。' : '';
      }
      rate(read(state));
      buttons.forEach(b => b.onclick = () => {
        save(state, b.textContent);
        rate(b.textContent);
      });
      field.value = read(key);
      field.oninput = () => save(key, field.value);
      box.ontoggle = async () => {
        if (!box.open) return;
        const status = root.querySelector('[role=status]');
        try {
          const {cases} = await import('./short-answers.js');
          root.querySelectorAll('p').forEach((p,i) => p.textContent = cases[id][i]);
          status.hidden = true;
          root.querySelector('section').hidden = false;
          box.ontoggle = null;
        } catch {
          status.textContent = '題目未載入，請確認連線後重新整理。';
        }
      };
    }
  });
}
