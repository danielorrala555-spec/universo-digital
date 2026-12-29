/* Digital Universe V5 — configuración */
const CONTACTO = {
    whatsapp: '593987285729',
    correo: 'thuniversodigital@gmail.com',
    github: '',
    linkedin: '',
    instagram: ''
};
// Clave pública de Web3Forms: las solicitudes llegan al correo con el que se creó.
const WEB3FORMS_KEY = '322fa919-e5fb-4193-ab38-e8ec7e85bc51';
const IMAGENES_DISPOSITIVOS = {
    inventario: 'img/inventario-dispositivos.webp',
    'andes-travel': '',
    vivero: '',
    akita: '',
    asistencias: ''
};

// Para añadir GIF o video: guarda el archivo en img/ y especifica su ruta y tipo.
// Tipo: 'gif' o 'video' (MP4/WebM). Vacío = fondo animado CSS de respaldo.
const FONDOS = {
    portada: { ruta: 'img/811DF4C1-58E5-4DD7-9863-22AAC934D6EE.GIF', tipo: 'gif' },
    'a-medida': { ruta: 'img/8DD3F302-A9F9-473C-9B46-B1730E8CE47F.GIF', tipo: 'gif' }
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const textoWA = 'Hola, Digital Universe. Quisiera más información sobre una solución a medida.';
const waURL = CONTACTO.whatsapp ? 'https://wa.me/' + String(CONTACTO.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(textoWA) : '';
document.querySelectorAll('.wa-float, .wa-direct').forEach(a => { if (waURL) a.href = waURL; else a.hidden = true; });
const contacto = document.getElementById('contacto-enlaces');
if (contacto) {
    contacto.replaceChildren();
    const links = [['WhatsApp', waURL], ['Correo', CONTACTO.correo && 'mailto:' + CONTACTO.correo], ['GitHub', CONTACTO.github], ['LinkedIn', CONTACTO.linkedin], ['Instagram', CONTACTO.instagram]];
    links.filter(([, href]) => href).forEach(([text, href], index) => {
        const a = document.createElement('a');
        a.className = index === 0 ? 'boton' : 'boton secundario';
        a.textContent = text; a.href = href;
        if (href.startsWith('https://')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        contacto.append(a);
    });
}
const anio = document.getElementById('anio'); if (anio) anio.textContent = new Date().getFullYear();

document.querySelectorAll('[data-solucion]').forEach(proyecto => {
    const figura = proyecto.querySelector('.dispositivos-preview');
    const ruta = IMAGENES_DISPOSITIVOS[proyecto.dataset.solucion];
    if (!figura || !ruta) return;
    const img = figura.querySelector('img');
    img.addEventListener('load', () => { figura.hidden = false; });
    img.addEventListener('error', () => { figura.hidden = true; });
    img.src = ruta;
});

// Animación progresiva: el contenido permanece visible si JS no está disponible.
if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const aparecer = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); aparecer.unobserve(e.target); }
    }), {threshold: .06});
    document.querySelectorAll('.reveal').forEach(el => { el.classList.add('reveal-ready'); aparecer.observe(el); });
    document.addEventListener('focusin', e => { const el = e.target.closest('.reveal'); if (el) el.classList.add('visible'); });
}
const menu = [...document.querySelectorAll('.menu a')];
const secciones = menu.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
let scrollScheduled = false;
function actualizarMenu() {
    scrollScheduled = false;
    const offset = Math.min(innerHeight * .35, 220);
    let active = secciones[0];
    secciones.forEach(s => { if (s.getBoundingClientRect().top <= offset) active = s; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 10) active = secciones.at(-1);
    menu.forEach(a => { const match = a.hash === '#' + active?.id; a.classList.toggle('activo', match); if (match) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', () => { if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(actualizarMenu); } }, {passive:true});
actualizarMenu();

// GIF o video opcional; si no hay archivo o no carga, queda el fondo CSS.
document.querySelectorAll('[data-media]').forEach(stage => {
    const conf = FONDOS[stage.dataset.media];
    const layer = stage.querySelector('.media-layer');
    const btn = stage.querySelector('.motion-toggle');
    let paused = false, loaded = false, media;
    function update() {
        stage.classList.toggle('motion-paused', paused);
        layer.hidden = !loaded || paused;
        if (media instanceof HTMLVideoElement) { if (paused) media.pause(); else if (loaded) media.play().catch(() => { layer.hidden = true; }); }
        btn.textContent = paused ? 'Reanudar movimiento' : 'Pausar movimiento';
        btn.setAttribute('aria-pressed', String(paused));
    }
    function setup() {
        if (media || paused || !conf?.ruta) return;
        if (conf.tipo === 'video') {
            media = document.createElement('video'); media.muted = true; media.loop = true; media.playsInline = true; media.preload = 'auto'; media.autoplay = true;
            media.addEventListener('loadeddata', () => { loaded = true; update(); });
        } else {
            media = document.createElement('img'); media.alt = ''; media.addEventListener('load', () => { loaded = true; update(); });
        }
        media.addEventListener('error', () => { loaded = false; update(); });
        layer.append(media); media.src = conf.ruta;
    }
    btn.addEventListener('click', () => { paused = !paused; setup(); update(); });
    
    setup(); update();
});

// Carrusel con controles, selección central, desplazamiento táctil y pausa.
const track = document.querySelector('.showcase-track');
if (track) {
    const slides = [...track.querySelectorAll('.showcase-slide')];
    const pause = document.querySelector('[data-carousel="pause"]');
    let index = 0, paused = false, hovering = false, focusing = false, inView = true, timer, settle;
    function active(i) { index = i; slides.forEach((s,j) => s.classList.toggle('is-current', i===j)); }
    function go(i, smooth = true) {
        i = (i + slides.length) % slides.length; active(i);
        const target = slides[i].offsetLeft - (track.clientWidth - slides[i].offsetWidth)/2;
        deslizar(target, smooth);
    }
    // Deslizamiento propio: se ve suave también con "Reducir movimiento" activado.
    let cuadro = 0;
    function detener() { cancelAnimationFrame(cuadro); track.style.scrollSnapType = ''; }
    function deslizar(destino, suave) {
        detener();
        const fin = Math.max(0, Math.min(destino, track.scrollWidth - track.clientWidth));
        if (!suave) { track.scrollLeft = fin; return; }
        const origen = track.scrollLeft, inicio = performance.now();
        track.style.scrollSnapType = 'none';
        const paso = ahora => {
            const p = Math.max(0, Math.min(1, (ahora - inicio) / 700));
            const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            track.scrollLeft = origen + (fin - origen) * e;
            if (p < 1) cuadro = requestAnimationFrame(paso); else track.style.scrollSnapType = '';
        };
        cuadro = requestAnimationFrame(paso);
    }
    track.addEventListener('touchstart', detener, { passive: true });
    function autoplay() { if (!paused && !hovering && !focusing && inView && !document.hidden) go(index+1); }
    function syncPause() { pause.textContent = paused ? '▶' : 'Ⅱ'; pause.setAttribute('aria-pressed', String(paused)); pause.setAttribute('aria-label',paused ? 'Reanudar carrusel' : 'Pausar carrusel'); }
    function resetTimer() { clearInterval(timer); timer = setInterval(autoplay, 5200); }
    document.querySelector('[data-carousel="prev"]').addEventListener('click', () => { go(index-1); resetTimer(); });
    document.querySelector('[data-carousel="next"]').addEventListener('click', () => { go(index+1); resetTimer(); });
    pause.addEventListener('click', () => { paused = !paused; syncPause(); resetTimer(); });
    track.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') hovering=true; });
    track.addEventListener('mouseleave',()=>hovering=false);
    track.addEventListener('focusin',e=>{ focusing=e.target.matches(':focus-visible'); });
    track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))focusing=false;});
    track.addEventListener('scroll',()=>{ clearTimeout(settle); settle=setTimeout(()=>{
        const center = track.getBoundingClientRect().left + track.clientWidth/2;
        let best=0, dist=Infinity; slides.forEach((s,i)=>{ const r=s.getBoundingClientRect(), d=Math.abs(r.left+r.width/2-center); if(d<dist){dist=d;best=i;} }); active(best);
    },120); },{passive:true});
    track.addEventListener('keydown',e=>{ if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));resetTimer();}});
    if('IntersectionObserver' in window) new IntersectionObserver(entries=>{ inView=entries[0].isIntersecting; },{threshold:.1}).observe(track);
    
    addEventListener('resize',()=>go(index,false)); syncPause(); go(innerWidth > 820 ? 1 : 0,false); resetTimer();
}
const cotizacion = document.getElementById('form-cotizacion');
if (cotizacion) {
    const boton = cotizacion.querySelector('button[type="submit"]');
    const estado = document.getElementById('estado-cotizacion');
    const configurado = WEB3FORMS_KEY.trim() !== '';
    let enviando = false;
    const mostrar = (texto, tipo = '') => {
        estado.textContent = texto;
        estado.dataset.tipo = tipo;
    };
    if (configurado) {
        cotizacion.action = 'https://api.web3forms.com/submit';
        cotizacion.dataset.offline = "false";
        cotizacion.querySelectorAll("input, select, textarea").forEach(c => c.disabled = false);
        boton.disabled = false;
        mostrar('');
    }
    if (!configurado) {
        cotizacion.querySelectorAll("label").forEach(label => {
            label.tabIndex = 0;
            const aviso = () => { mostrar("Formulario temporalmente desactivado. Consulta por WhatsApp.", "offline"); estado.focus({preventScroll:true}); };
            label.addEventListener("click", aviso);
            label.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aviso(); } });
        });
    }
    document.querySelectorAll('.cotizar-solucion').forEach(a => a.addEventListener('click', () => {
        if (configurado) cotizacion.elements.tipo.value = a.dataset.proyecto;
    }));
    cotizacion.addEventListener('submit', async e => {
        e.preventDefault();
        if (!configurado || enviando || !cotizacion.reportValidity()) return;
        if (cotizacion.elements.botcheck.checked) {
            mostrar('No se pudo enviar la solicitud.', 'error');
            return;
        }
        const datos = new FormData(cotizacion);
        datos.append('access_key', WEB3FORMS_KEY);
        enviando = true;
        boton.disabled = true;
        boton.textContent = 'Enviando…';
        cotizacion.setAttribute('aria-busy', 'true');
        mostrar('Enviando tu solicitud…');
        try {
            const respuesta = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: datos,
                headers: { Accept: 'application/json' }
            });
            const resultado = await respuesta.json();
            if (!respuesta.ok || !resultado.success) {
                mostrar('No se pudo enviar la solicitud. Revisa tus datos o contacta por WhatsApp.', 'error');
                return;
            }
            cotizacion.reset();
            mostrar('¡Solicitud enviada! Gracias por escribirnos, te responderemos pronto.', 'ok');
        } catch {
            mostrar('No pudimos confirmar el envío. Comprueba la conexión o contacta por WhatsApp.', 'error');
        } finally {
            enviando = false;
            boton.disabled = false;
            boton.textContent = 'Enviar solicitud';
            cotizacion.removeAttribute('aria-busy');
        }
    });
}

// Inventario Pro: cada 3 segundos la imagen siguiente entra por arriba y la actual sale por abajo.
document.querySelectorAll('.ventana-vertical .pila').forEach(pila => {
    let actual = 0, visible = !('IntersectionObserver' in window);
    pila.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.remove()));
    if (!visible) new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: .3 }).observe(pila);
    setInterval(() => {
        const fotos = [...pila.querySelectorAll('img')];
        if (fotos.length < 2 || !visible || document.hidden || reduceMotion.matches) return;
        const sale = fotos[actual % fotos.length];
        actual = (actual + 1) % fotos.length;
        const entra = fotos[actual];
        const opciones = { duration: 900, easing: 'cubic-bezier(.45,0,.2,1)' };
        entra.classList.add('activa');
        entra.animate([{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], opciones);
        sale.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], opciones)
            .finished.then(() => sale.classList.remove('activa'));
    }, 3000);
});

// Copiar el valor de acceso de esa fila, también al abrir el HTML localmente.
document.querySelectorAll('.demo-copy').forEach(button => {
    let reset;
    button.addEventListener('click', async () => {
        const code = button.closest('.demo-access-row').querySelector('code');
        const value = code.textContent.trim();
        const selection = window.getSelection();
        let copied = false;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(value);
                copied = true;
            }
        } catch {}
        if (!copied) {
            const temp = document.createElement('textarea');
            temp.value = value;
            temp.setAttribute('readonly', '');
            Object.assign(temp.style, {position:'fixed', top:'0', left:'0', opacity:'0', pointerEvents:'none'});
            document.body.append(temp);
            temp.select();
            try { copied = document.execCommand('copy'); } catch {}
            temp.remove();
            button.focus({preventScroll:true});
        }
        if (!copied && selection) {
            const range = document.createRange();
            range.selectNodeContents(code);
            selection.removeAllRanges();
            selection.addRange(range);
        }
        clearTimeout(reset);
        button.textContent = copied ? 'Copiado' : 'Seleccionado';
        button.dataset.copied = String(copied);
        reset = setTimeout(() => {
            button.textContent = 'Copiar';
            delete button.dataset.copied;
        }, 1800);
    });
});

// Barra superior: transparente sobre la portada y oscura al bajar.
const barraSuperior = document.querySelector('.topbar');
const pintarBarra = () => barraSuperior.classList.toggle('bajada', scrollY > 30);
addEventListener('scroll', pintarBarra, { passive: true });
pintarBarra();
