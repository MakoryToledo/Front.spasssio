document.addEventListener('DOMContentLoaded', () => {

    const contentContainer = document.querySelector('.content-container');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const backViewBtn = document.getElementById('backViewBtn');

    // Crear dinámicamente el elemento de carga (loader) dentro del contenedor principal si no existe
    let loaderOverlay = document.createElement('div');
    loaderOverlay.className = 'spa-loader-overlay';
    loaderOverlay.style.display = 'none';
    loaderOverlay.innerHTML = `
        <div class="spinner-wheel"></div>
        <span class="loading-text">Cargando...</span>
    `;
    contentContainer.style.position = 'relative';
    contentContainer.appendChild(loaderOverlay);

    function mostrarLoader(mostrar) {
        loaderOverlay.style.display = mostrar ? 'flex' : 'none';
        if (mostrar) {
            loaderOverlay.classList.add('active');
        } else {
            loaderOverlay.classList.remove('active');
        }
    }

    function cargarHojaEstilos(href, id) {
        return new Promise(resolve => {
            const link = document.createElement('link');
            link.id = id;
            link.rel = 'stylesheet';
            link.href = href;
            link.addEventListener('load', resolve, { once: true });
            link.addEventListener('error', resolve, { once: true });
            document.head.appendChild(link);
        });
    }

    function cargarScriptVista(src) {
        return new Promise(resolve => {
            const script = document.createElement('script');
            script.id = 'dinamic-script';
            script.src = src;
            script.addEventListener('load', resolve, { once: true });
            script.addEventListener('error', resolve, { once: true });
            document.body.appendChild(script);
        });
    }

    // 1. Control del menú hamburguesa para dispositivos móviles con animación fluida
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            if (!sidebar || !sidebarOverlay) return;
            const abierto = sidebar.classList.toggle('active');
            sidebarOverlay.classList.toggle('active', abierto);
            mobileMenuBtn.setAttribute('aria-expanded', String(abierto));
            mobileMenuBtn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
        });
    }

    function actualizarBotonRetroceso(vistaActual = 'index') {
        if (!backViewBtn) return;
        const vistasPrincipales = ['index', 'progreso', 'ranking', 'ajustes', 'rutinas'];
        backViewBtn.hidden = vistasPrincipales.includes(vistaActual);
    }

    if (backViewBtn) {
        backViewBtn.addEventListener('click', () => {
            if (window.history.state && window.history.state.canGoBack) {
                window.history.back();
            } else {
                cargarVista('index', false);
            }
        });
    }

    const vistaInicial = document.body.dataset.initialView || 'index';
    window.history.replaceState({ targetName: vistaInicial, canGoBack: false }, '', window.location.pathname);
    actualizarBotonRetroceso(vistaInicial);
    const enlaceInicial = document.querySelector(`.sidebar-nav a[data-target="${vistaInicial}"]`);
    if (enlaceInicial) enlaceInicial.classList.add('active');

    window.addEventListener('popstate', (event) => {
        const targetName = event.state && event.state.targetName ? event.state.targetName : 'index';
        actualizarBotonRetroceso(targetName);
        cargarVista(targetName, false);
    });

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            if (sidebar) sidebar.classList.remove('active');
            sidebarOverlay.classList.remove('active');
            if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
    }

    // 2. Navegación SPA por Delegación de Eventos (Funciona siempre, incluso tras inyectar contenido nuevo)
    document.addEventListener('click', async (e) => {
        const targetElement = e.target.closest('[data-target]');
        if (!targetElement) return;

        e.preventDefault();

        const targetName = targetElement.getAttribute('data-target');
        await cargarVista(targetName, true);
    });

    async function cargarVista(targetName, guardarEnHistorial) {
        const targetPage = targetName + '.html';
        // Actualizar clases activas únicamente en los elementos del menú lateral
        const sidebarNavItems = document.querySelectorAll('.sidebar-nav a[data-target]');
        sidebarNavItems.forEach(btn => btn.classList.remove('active'));
        
        const matchingSidebarLink = document.querySelector(`.sidebar-nav a[data-target="${targetName}"]`);
        if (matchingSidebarLink) {
            matchingSidebarLink.classList.add('active');
        }

        // Cerrar menú en móvil tras hacer clic
        if (window.innerWidth <= 768) {
            if (sidebar) sidebar.classList.remove('active');
            if (sidebarOverlay) sidebarOverlay.classList.remove('active');
            if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }

        // Mostrar pantalla de carga con la ruedita
        mostrarLoader(true);

        try {
            // Pequeño respiro visual para apreciar la animación de carga (300ms)
            await new Promise(resolve => setTimeout(resolve, 300));

            // Pide el archivo HTML correspondiente
            const response = await fetch(targetPage);
            if (!response.ok) throw new Error('No se pudo cargar la vista');
            
            const htmlText = await response.text();
            
            // Extraer únicamente lo que está dentro de .content-container del archivo externo
            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlText, 'text/html');
            const nuevoContenido = doc.querySelector('.content-container');
            const nuevoModalAviso = doc.querySelector('#hybridIntroOverlay');
            const modalAvisoAnterior = document.getElementById('hybridIntroOverlay');
            if (modalAvisoAnterior) modalAvisoAnterior.remove();

            if (nuevoContenido) {
                if (window.__hybridTimerController) window.__hybridTimerController.destroy();
                // Inyectar el contenido limpio dentro de tu index
                contentContainer.innerHTML = nuevoContenido.innerHTML;
                if (nuevoModalAviso) document.body.appendChild(nuevoModalAviso);
                contentContainer.classList.toggle('dashboard-content', targetName === 'index');
                contentContainer.classList.toggle('routines-page-content', targetName === 'rutinas');
                const esReproductorHibrido = nuevoContenido.hasAttribute('data-hybrid-player');
                contentContainer.classList.toggle('hybrid-player', esReproductorHibrido);
                if (esReproductorHibrido) {
                    contentContainer.setAttribute('data-hybrid-player', '');
                    contentContainer.dataset.duration = nuevoContenido.dataset.duration || '40';
                    contentContainer.dataset.exercises = nuevoContenido.dataset.exercises || '';
                } else {
                    contentContainer.removeAttribute('data-hybrid-player');
                    delete contentContainer.dataset.duration;
                    delete contentContainer.dataset.exercises;
                }
                
                // Re-insertar el loader en el nuevo innerHTML para que no se pierda
                contentContainer.style.position = 'relative';
                contentContainer.appendChild(loaderOverlay);

                // Cargar o actualizar los estilos y scripts específicos de esta sección
                await actualizarEstilosExtra(targetName);
            } else {
                contentContainer.innerHTML = '<p style="padding: 20px; color: red;">Error: La vista no tiene un contenedor de contenido válido (.content-container).</p>';
                contentContainer.appendChild(loaderOverlay);
            }

            // Subir el scroll arriba del contenedor al cambiar de vista
            contentContainer.scrollTop = 0;

            if (guardarEnHistorial && window.history && window.history.pushState) {
                window.history.pushState({ targetName, canGoBack: true }, '', window.location.pathname);
            }

            actualizarBotonRetroceso(targetName);

        } catch (error) {
            console.error(error);
            contentContainer.innerHTML = `<p style="padding: 20px; color: #ef4444;">Error al cargar la página ${targetPage}. Verifica que el archivo exista en tu carpeta.</p>`;
            contentContainer.appendChild(loaderOverlay);
        } finally {
            // Ocultar pantalla de carga
            mostrarLoader(false);
        }
    }

    // 3. Función auxiliar para cargar hojas de estilo y scripts específicos por sección de forma dinámica
    async function actualizarEstilosExtra(seccion) {
        // Eliminar el link CSS dinámico anterior si existía
        const cssAnterior = document.getElementById('dinamic-css');
        if (cssAnterior) cssAnterior.remove();

        const paletaAnterior = document.getElementById('dinamic-palette');
        if (paletaAnterior) paletaAnterior.remove();

        const timerCssAnterior = document.getElementById('dinamic-timer-css');
        if (timerCssAnterior) timerCssAnterior.remove();

        const animacionesAnteriores = document.getElementById('dinamic-animations');
        if (animacionesAnteriores && seccion !== 'index') animacionesAnteriores.remove();

        // index.css contiene el shell del dashboard (body fijo y scroll interno).
        // Se quita al entrar en otra vista para que no altere su layout.
        if (seccion !== 'index') {
            document.querySelectorAll('link[href*="css/index.css"], link[href*="css/animaciones.css"]').forEach(link => link.remove());
        }

        // Eliminar el script dinámico anterior si existía
        const scriptAnterior = document.getElementById('dinamic-script');
        if (scriptAnterior) scriptAnterior.remove();

        if (seccion === 'index') {
            if (!document.querySelector('link[href*="css/index.css"]')) {
                await cargarHojaEstilos('css/index.css', 'dinamic-css');
            }
            if (!document.querySelector('link[href*="css/animaciones.css"]')) {
                await cargarHojaEstilos('css/animaciones.css', 'dinamic-animations');
            }
            await cargarHojaEstilos('css/paleta.css', 'dinamic-palette');
            return;
        }

        // Para cualquier otra sección (incluyendo 'blogs'), enlazamos su CSS correspondiente
        await cargarHojaEstilos(`css/${seccion}.css`, 'dinamic-css');

        if (['cardio', 'cardioalta', 'cardiomedio'].includes(seccion)) {
            await cargarHojaEstilos('css/timer.css', 'dinamic-timer-css');
        }

        // La identidad visual compartida debe quedar después de los estilos de cada vista.
        await cargarHojaEstilos('css/paleta.css', 'dinamic-palette');

        // Si la sección es rutinas, inyectamos su script dinámicamente
        if (seccion === 'rutinas') {
            await cargarScriptVista('js/rutinas.js');
        }

        if (seccion === 'blogs') {
            await cargarScriptVista('js/blogs.js');
        }

        // Si la sección es timer o cardio, inyectamos su script del cronómetro
        if (seccion === 'timer' || seccion === 'cardio' || seccion === 'cardioalta' || seccion === 'cardiomedio') {
            await cargarScriptVista('js/timer.js');
        }
    }

});
