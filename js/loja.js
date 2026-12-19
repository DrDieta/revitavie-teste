(() => {
  const menu = document.querySelector('.abre-menu');
  menu?.addEventListener('click', () => {
    const aberto = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', aberto);
    document.getElementById('menu').classList.toggle('aberto', aberto);
  });

  // Guarda a origem da campanha e leva até o checkout.
  const CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid'];
  let origem = {};
  try { origem = JSON.parse(sessionStorage.getItem('rv_origem')) || {}; } catch {}
  const q = new URLSearchParams(location.search);
  if (CAMPOS.some((c) => q.get(c))) {
    origem = Object.fromEntries(CAMPOS.filter((c) => q.get(c)).map((c) => [c, q.get(c)]));
    try { sessionStorage.setItem('rv_origem', JSON.stringify(origem)); } catch {}
  }

  const aviso = document.getElementById('aviso');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-kit]');
    if (!a) return;
    if (a.getAttribute('href') === '#checkout') { e.preventDefault(); aviso.showModal(); return; }
    const u = new URL(a.href);
    for (const [c, v] of Object.entries(origem)) u.searchParams.set(c, v);
    a.href = u.href;
  });

  // Vídeos: tocam sem som quando aparecem na tela; só um fica com som por vez.
  const quadros = [...document.querySelectorAll('[data-video]')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tocar = (v) => v.play().catch(() => {});
  const som = (fig, ligado) => {
    const b = fig.querySelector('[data-som]');
    fig.querySelector('video').muted = !ligado;
    if (b) { b.textContent = ligado ? 'Tirar som' : 'Ativar som'; b.setAttribute('aria-pressed', String(ligado)); }
  };
  const olho = new IntersectionObserver((itens) => itens.forEach(({ target, isIntersecting }) => {
    const v = target.querySelector('video');
    if (!isIntersecting) { v.pause(); som(target, false); }
    else if (!calmo && !target.dataset.parado) tocar(v);
  }), { threshold: 0.35 });
  quadros.forEach((fig) => {
    const v = fig.querySelector('video');
    const pausa = fig.querySelector('[data-pausa]');
    v.addEventListener('play', () => { pausa.textContent = 'Pausar'; });
    v.addEventListener('pause', () => { pausa.textContent = 'Assistir'; });
    pausa.addEventListener('click', () => {
      if (v.paused) { delete fig.dataset.parado; tocar(v); } else { fig.dataset.parado = '1'; v.pause(); }
    });
    fig.querySelector('[data-som]')?.addEventListener('click', () => {
      const ligar = v.muted;
      quadros.forEach((q) => som(q, false));
      som(fig, ligar);
      if (ligar) { delete fig.dataset.parado; tocar(v); }
    });
    olho.observe(fig);
  });

  const form = document.querySelector('[data-seletor]');
  const barra = document.querySelector('[data-barra]');
  const principal = document.querySelector('[data-principal] a');
  const atualizar = () => {
    const o = form.querySelector('input:checked');
    const links = [principal, barra?.querySelector('a')].filter(Boolean);
    links.forEach((a) => { a.href = o.dataset.checkout; a.setAttribute('href', o.dataset.checkout); a.dataset.kit = o.value; });
    if (barra) {
      barra.querySelector('[data-nome]').textContent = o.dataset.nome;
      barra.querySelector('[data-preco]').textContent = o.dataset.preco;
    }
  };
  if (form) {
    form.addEventListener('change', atualizar);
    form.addEventListener('submit', (e) => e.preventDefault());
    atualizar();
  }
  if (barra && principal) new IntersectionObserver(([x]) => {
    const mostrar = !x.isIntersecting;
    barra.classList.toggle('visivel', mostrar);
    barra.inert = !mostrar;
    barra.setAttribute('aria-hidden', String(!mostrar));
  }, { rootMargin: '0px 0px 100000px 0px' }).observe(principal); // só conta como fora quando já passou para cima
})();
