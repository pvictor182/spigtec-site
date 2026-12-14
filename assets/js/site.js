// Site institucional SPIGTEC: topo, menu, revelação ao rolar e orçamento pelo WhatsApp (sem servidor).
(() => {
  const $ = (s) => document.querySelector(s);
  const ZAP = 'https://wa.me/5514991631545?text=';
  const topo = $('#topo'), zap = $('#zap'), contato = $('#contato');
  const aoRolar = () => { topo.toggleAttribute('data-rolou', scrollY > 40); const r = contato.getBoundingClientRect(); zap.toggleAttribute('data-some', r.top < innerHeight * 0.6); };
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();

  const gaveta = $('#gaveta'), abre = $('#abre-menu');
  const menu = (aberto) => { gaveta.toggleAttribute('data-aberta', aberto); abre.setAttribute('aria-expanded', String(aberto)); document.body.style.overflow = aberto ? 'hidden' : ''; (aberto ? $('#fecha-menu') : abre).focus({ preventScroll: true }); };
  abre.addEventListener('click', () => menu(true)); $('#fecha-menu').addEventListener('click', () => menu(false));
  gaveta.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && gaveta.hasAttribute('data-aberta')) menu(false); });

  const obs = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute('data-visto', ''); obs.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
  document.querySelectorAll('[data-revela]').forEach((el) => (obs ? obs.observe(el) : el.setAttribute('data-visto', '')));

  // carrossel de serviços no celular: contador e bolinhas mostram que há mais para o lado
  const trilho = document.querySelector('.servs'), guia = $('#guia');
  if (trilho && guia) {
    const itens = [...trilho.children]; const pontos = guia.querySelector('.guia-pontos'), conta = guia.querySelector('.guia-conta');
    pontos.innerHTML = itens.map((_, i) => '<button type="button" aria-label="Ir para o serviço ' + (i + 1) + '"></button>').join('');
    const marcar = () => { const meio = trilho.scrollLeft + trilho.clientWidth / 2; let n = 0, d = 1e9; itens.forEach((el, i) => { const c = el.offsetLeft - trilho.offsetLeft + el.offsetWidth / 2; if (Math.abs(c - meio) < d) { d = Math.abs(c - meio); n = i; } }); [...pontos.children].forEach((b, i) => b.toggleAttribute('data-ativo', i === n)); conta.textContent = (n + 1) + ' de ' + itens.length; };
    trilho.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true }); addEventListener('resize', marcar); marcar();
    pontos.addEventListener('click', (e) => { const i = [...pontos.children].indexOf(e.target); if (i >= 0) itens[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); });
  }

  // botões que levam ao formulário já com o assunto
  const form = $('#form');
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-zap]'); if (!a) return; if (form.offsetParent === null) { e.preventDefault(); window.open(ZAP + encodeURIComponent('Olá! ' + a.dataset.zap + '. (enviado pelo site)'), '_blank', 'noopener'); return; } const s = a.dataset.servico; if (s) form.elements.servico.value = s; if (!form.elements.msg.value) form.elements.msg.value = a.dataset.zap + '.'; setTimeout(() => form.elements.nome.focus({ preventScroll: true }), 600); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const f = form.elements, erro = $('#erro');
    const falta = [f.nome, f.msg].find((c) => !c.value.trim());
    [f.nome, f.msg].forEach((c) => c.setAttribute('aria-invalid', String(!c.value.trim())));
    if (falta) { erro.textContent = 'Preencha seu nome e a mensagem.'; falta.focus(); return; }
    erro.textContent = '';
    const linhas = [`Olá, sou ${f.nome.value.trim()}${f.cidade.value.trim() ? ', de ' + f.cidade.value.trim() : ''}.`, f.servico.value ? `Serviço: ${f.servico.value}` : '', f.msg.value.trim(), f.tel.value.trim() ? `Telefone: ${f.tel.value.trim()}` : '', '(enviado pelo site)'].filter(Boolean);
    window.open(ZAP + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
  });
})();
