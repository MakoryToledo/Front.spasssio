// ==========================================
// LÓGICA DEL CRONÓMETRO DE CARDIO, RONDAS DE INTENSIDAD Y CIERRE (SPA COMPATIBLE)
// ==========================================

(() => {
    const hybridPlayer = document.querySelector('[data-hybrid-player]');
    if (hybridPlayer) {
        if (window.__hybridTimerController) window.__hybridTimerController.destroy();
        document.body.classList.add('modal-open');
        const exercises = (hybridPlayer.dataset.exercises || 'Jumping Jacks Dinámicos|Rodillas al Pecho|Skater Jumps|Sentadilla con Salto|Mountain Climbers').split('|');
        const duration = Number(hybridPlayer.dataset.duration) || 40;
        const stageNames = ['Calentamiento', 'Activación', 'Resistencia', 'Intensidad', 'Recuperación'];
        const ring = hybridPlayer.querySelector('#hybridClockRing');
        const circumference = 2 * Math.PI * 65;
        let block = 0;
        let round = 1;
        let seconds = duration;
        let running = false;
        let interval = null;

        const formatTime = value => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
        const pause = () => {
            running = false;
            if (interval) clearInterval(interval);
            interval = null;
            const icon = hybridPlayer.querySelector('#hybridPlayIcon');
            const label = hybridPlayer.querySelector('#hybridPlayLabel');
            const button = hybridPlayer.querySelector('#hybridPlayButton');
            if (icon) { icon.classList.remove('fa-pause'); icon.classList.add('fa-play'); }
            if (label) label.textContent = 'Iniciar';
            if (button) button.setAttribute('aria-label', 'Iniciar ejercicio');
        };
        const render = () => {
            const exercise = exercises[block] || exercises[0];
            const clock = hybridPlayer.querySelector('#hybridClockText');
            const total = hybridPlayer.querySelector('#hybridTotalTime');
            const secondsLabel = hybridPlayer.querySelector('#hybridSecondsLabel');
            const blockLabel = hybridPlayer.querySelector('#hybridBlockLabel');
            const exerciseTitle = hybridPlayer.querySelector('#hybridExerciseTitle');
            const roundLabel = hybridPlayer.querySelector('#hybridRoundLabel');
            const badge = hybridPlayer.querySelector('#hybridStageText') || hybridPlayer.querySelector('#hybridStageBadge');
            if (clock) clock.textContent = formatTime(seconds);
            if (total) total.textContent = formatTime(seconds);
            if (secondsLabel) secondsLabel.textContent = `${seconds} Seg`;
            if (blockLabel) blockLabel.textContent = `BLOQUE ${block + 1} • ${exercise.toUpperCase()}`;
            if (exerciseTitle) exerciseTitle.textContent = exercise;
            if (roundLabel) roundLabel.textContent = `Ronda ${round} de 3`;
            if (badge) badge.textContent = `ETAPA ${block + 1}: ${(stageNames[block] || 'Entrenamiento').toUpperCase()}`;
            hybridPlayer.querySelectorAll('[data-hybrid-segment]').forEach((segment, index) => {
                segment.classList.toggle('is-active', index === block);
                segment.classList.toggle('is-complete', index < block);
                const label = segment.querySelector('.hybrid-stage-label');
                if (label) label.textContent = index === block ? (stageNames[index] || '') : '';
            });
            const fill = hybridPlayer.querySelector('#hybridIntensityFill');
            const intensity = hybridPlayer.querySelector('#hybridIntensityLabel');
            const intensityLevels = [
                { label: 'Intensidad baja', height: 25, color: '#0EA5E9' },
                { label: 'Intensidad media', height: 50, color: '#FACC15' },
                { label: 'Intensidad alta', height: 100, color: '#EF4444' }
            ];
            const level = intensityLevels[Math.min(round - 1, intensityLevels.length - 1)];
            if (intensity) intensity.textContent = level.label;
            if (fill) {
                fill.style.height = `${level.height}%`;
                fill.style.backgroundColor = level.color;
            }
            if (ring) {
                ring.style.strokeDasharray = `${circumference}`;
                ring.style.strokeDashoffset = `${circumference * (1 - seconds / duration)}`;
            }
        };
        const advance = direction => {
            pause();
            if (direction > 0) {
                if (block < exercises.length - 1) block++;
                else if (round < 3) { round++; block = 0; }
            } else if (block > 0) block--;
            else if (round > 1) { round--; block = exercises.length - 1; }
            seconds = duration;
            render();
        };
        const start = () => {
            if (running) return;
            running = true;
            const icon = hybridPlayer.querySelector('#hybridPlayIcon');
            const label = hybridPlayer.querySelector('#hybridPlayLabel');
            const button = hybridPlayer.querySelector('#hybridPlayButton');
            if (icon) { icon.classList.remove('fa-play'); icon.classList.add('fa-pause'); }
            if (label) label.textContent = 'Pausar';
            if (button) button.setAttribute('aria-label', 'Pausar ejercicio');
            interval = setInterval(() => {
                if (seconds > 0) { seconds--; render(); }
                else if (block < exercises.length - 1 || round < 3) advance(1);
                else pause();
            }, 1000);
        };

        const hybridClickHandler = event => {
            if (event.target.closest('#hybridAcceptIntro')) {
                const modal = document.getElementById('hybridIntroOverlay');
                if (modal) { modal.classList.add('hidden'); modal.setAttribute('aria-hidden', 'true'); }
                document.body.classList.remove('modal-open');
                return;
            }
            if (!hybridPlayer.contains(event.target)) return;
            if (event.target.closest('#hybridPlayButton')) { running ? pause() : start(); return; }
            if (event.target.closest('#hybridRestartButton')) { pause(); block = 0; round = 1; seconds = duration; render(); return; }
            if (event.target.closest('#hybridPrevButton')) { advance(-1); return; }
            if (event.target.closest('#hybridNextButton')) advance(1);
        };
        document.addEventListener('click', hybridClickHandler);
        window.__hybridTimerController = {
            destroy() {
                pause();
                document.removeEventListener('click', hybridClickHandler);
                document.body.classList.remove('modal-open');
                window.__hybridTimerController = null;
            }
        };
        render();
        return;
    }

    const DURACION_BLOQUE = 45;
    const EJERCICIOS_POR_RONDA = [
        'Jumping Jacks Dinámicos',
        'Rodillas al Pecho',
        'Skater Jumps',
        'Sentadilla con Salto',
        'Mountain Climbers'
    ];
    const TOTAL_EJERCICIOS = EJERCICIOS_POR_RONDA.length; // 5
    const DURACION_RUEDITA_RONDA = DURACION_BLOQUE * TOTAL_EJERCICIOS; // 225 segundos

    const RONDAS = [
        {
            label: 'Intensidad baja',
            levelClass: 'level-low',
            ringColor: '#38bdf8',
            glow: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.45))'
        },
        {
            label: 'Intensidad media-alta',
            levelClass: 'level-medium-high',
            ringColor: '#facc15',
            glow: 'drop-shadow(0 0 8px rgba(250, 204, 21, 0.48))'
        },
        {
            label: 'Intensidad alta',
            levelClass: 'level-high',
            ringColor: '#f97316',
            glow: 'drop-shadow(0 0 10px rgba(249, 115, 22, 0.52))'
        }
    ];

    const RADIO_ANILLO = 78;
    const CIRCUNFERENCIA_ANILLO = 2 * Math.PI * RADIO_ANILLO;

    let rondaActual = 0; // 0, 1, 2
    let indiceEjercicio = 0; // 0..4
    let tiempoBloqueRestante = DURACION_BLOQUE; // 45..0
    let tiempoRueditaRestante = DURACION_RUEDITA_RONDA; // 225..0
    let intervaloTimer = null;
    let estaCorriendo = false;

    function obtenerElementos() {
        return {
            display: document.getElementById('bigClockDisplay'),
            phaseTag: document.getElementById('phaseTag'),
            phaseTitle: document.getElementById('phaseTitle'),
            intensityContainer: document.querySelector('.intensity-side-indicator'),
            intensityLabel: document.getElementById('intensityStatusLabel'),
            progressCircle: document.getElementById('clockProgressCircle'),
            btnToggle: document.getElementById('btnTogglePlay'),
            btnRestart: document.getElementById('btnRestartTimer'),
            btnPrev: document.getElementById('btnPrevExercise'),
            btnNext: document.getElementById('btnNextExercise'),
            btnRepeatRoutine: document.getElementById('btnRepeatCardioRoutine'),
            playIcon: document.getElementById('playIcon'),
            introOverlay: document.getElementById('cardioIntroOverlay'),
            completeOverlay: document.getElementById('cardioCompleteOverlay')
        };
    }

    function formatearTiempo(segundos) {
        const mins = Math.floor(segundos / 60);
        const secs = segundos % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function actualizarIntensidadVisual() {
        const { intensityContainer, intensityLabel, progressCircle } = obtenerElementos();
        const ronda = RONDAS[rondaActual] || RONDAS[0];

        if (intensityContainer) {
            intensityContainer.classList.remove('level-low', 'level-medium-high', 'level-high');
            intensityContainer.classList.add(ronda.levelClass);
        }

        if (intensityLabel) {
            intensityLabel.textContent = ronda.label;
        }

        if (progressCircle) {
            progressCircle.style.stroke = ronda.ringColor;
            progressCircle.style.filter = ronda.glow;
        }
    }

    function actualizarAnillo() {
        const { progressCircle } = obtenerElementos();
        if (!progressCircle) return;

        const fraccion = DURACION_RUEDITA_RONDA > 0
            ? Math.max(0, Math.min(1, tiempoRueditaRestante / DURACION_RUEDITA_RONDA))
            : 0;

        progressCircle.style.strokeDasharray = `${CIRCUNFERENCIA_ANILLO}`;
        progressCircle.style.strokeDashoffset = `${CIRCUNFERENCIA_ANILLO * (1 - fraccion)}`;
    }

    function actualizarBoton() {
        const { btnToggle, playIcon } = obtenerElementos();
        if (!btnToggle || !playIcon) return;

        if (estaCorriendo) {
            btnToggle.classList.add('is-paused');
            playIcon.classList.remove('fa-play');
            playIcon.classList.add('fa-pause');
        } else {
            btnToggle.classList.remove('is-paused');
            playIcon.classList.remove('fa-pause');
            playIcon.classList.add('fa-play');
        }
    }

    function actualizarDisplay() {
        const { display, phaseTag, phaseTitle } = obtenerElementos();

        if (display) {
            display.textContent = formatearTiempo(tiempoBloqueRestante);
        }

        if (phaseTag) {
            phaseTag.textContent = `Bloque ${indiceEjercicio + 1} de ${TOTAL_EJERCICIOS} • Ronda ${rondaActual + 1} de ${RONDAS.length}`;
        }

        if (phaseTitle) {
            phaseTitle.textContent = EJERCICIOS_POR_RONDA[indiceEjercicio] || EJERCICIOS_POR_RONDA[0];
        }

        actualizarIntensidadVisual();
        actualizarAnillo();
    }

    function sincronizarRueditaConBloque() {
        const bloquesCompletadosAntes = indiceEjercicio;
        const transcurridoEnBloque = Math.max(0, Math.min(DURACION_BLOQUE, DURACION_BLOQUE - tiempoBloqueRestante));
        const transcurridoTotal = (bloquesCompletadosAntes * DURACION_BLOQUE) + transcurridoEnBloque;
        tiempoRueditaRestante = Math.max(0, DURACION_RUEDITA_RONDA - transcurridoTotal);
    }

    function adelantarEjercicio() {
        ocultarFelicitaciones();
        tiempoBloqueRestante = DURACION_BLOQUE;

        if (indiceEjercicio < TOTAL_EJERCICIOS - 1) {
            indiceEjercicio++;
            sincronizarRueditaConBloque();
            actualizarDisplay();
            return;
        }

        // Si estamos en el bloque 5 de 5, avanzar pasa a la siguiente ronda o termina
        if (rondaActual < RONDAS.length - 1) {
            rondaActual++;
            indiceEjercicio = 0;
            tiempoRueditaRestante = DURACION_RUEDITA_RONDA;
            actualizarDisplay();
        } else {
            tiempoRueditaRestante = 0;
            actualizarDisplay();
            pausarTimer();
            mostrarFelicitaciones();
        }
    }

    function atrasarEjercicio() {
        ocultarFelicitaciones();
        tiempoBloqueRestante = DURACION_BLOQUE;

        if (indiceEjercicio > 0) {
            indiceEjercicio--;
            sincronizarRueditaConBloque();
            actualizarDisplay();
            return;
        }

        // Si estamos en el bloque 1 y hay ronda previa, retrocede al último bloque de la ronda anterior
        if (rondaActual > 0) {
            rondaActual--;
            indiceEjercicio = TOTAL_EJERCICIOS - 1;
            sincronizarRueditaConBloque();
            actualizarDisplay();
            return;
        }

        // En Ronda 1, Bloque 1: reinicia al inicio limpio
        tiempoRueditaRestante = DURACION_RUEDITA_RONDA;
        actualizarDisplay();
    }

    function ocultarFelicitaciones() {
        const { completeOverlay } = obtenerElementos();
        if (!completeOverlay) return;

        completeOverlay.classList.add('hidden');
        completeOverlay.style.display = 'none';
    }

    function mostrarFelicitaciones() {
        const { completeOverlay } = obtenerElementos();
        if (!completeOverlay) return;

        completeOverlay.style.display = 'flex';
        completeOverlay.classList.remove('hidden');
    }

    function pausarTimer() {
        estaCorriendo = false;
        if (intervaloTimer) {
            clearInterval(intervaloTimer);
            intervaloTimer = null;
        }
        actualizarBoton();
    }

    function reiniciarEstadoRutina() {
        pausarTimer();
        ocultarFelicitaciones();
        rondaActual = 0;
        indiceEjercicio = 0;
        tiempoBloqueRestante = DURACION_BLOQUE;
        tiempoRueditaRestante = DURACION_RUEDITA_RONDA;
        actualizarDisplay();
    }

    function avanzarSegundo() {
        if (tiempoBloqueRestante > 0) {
            tiempoBloqueRestante--;
        }

        if (tiempoRueditaRestante > 0) {
            tiempoRueditaRestante--;
        }

        // Si se completó el bloque de 45s y aún queda tiempo en la ruedita de 225s
        if (tiempoBloqueRestante === 0 && tiempoRueditaRestante > 0) {
            if (indiceEjercicio < TOTAL_EJERCICIOS - 1) {
                indiceEjercicio++;
            } else {
                indiceEjercicio = 0;
            }
            tiempoBloqueRestante = DURACION_BLOQUE;
            actualizarDisplay();
            return;
        }

        // Si la ruedita de 225s llegó a 0
        if (tiempoRueditaRestante === 0) {
            actualizarDisplay();

            if (rondaActual < RONDAS.length - 1) {
                // Siguiente ronda: repiten los 5 ejercicios y los 225s de la ruedita
                rondaActual++;
                indiceEjercicio = 0;
                tiempoBloqueRestante = DURACION_BLOQUE;
                tiempoRueditaRestante = DURACION_RUEDITA_RONDA;
                actualizarDisplay();
            } else {
                // Fin de las 3 rondas: mostrar felicitaciones
                pausarTimer();
                mostrarFelicitaciones();
            }
            return;
        }

        actualizarDisplay();
    }

    function iniciarTimer() {
        if (estaCorriendo) return;
        ocultarFelicitaciones();

        estaCorriendo = true;
        actualizarBoton();

        intervaloTimer = setInterval(() => {
            avanzarSegundo();
        }, 1000);
    }

    function ocultarAvisoPrevio() {
        const { introOverlay } = obtenerElementos();
        if (!introOverlay) return;

        introOverlay.classList.add('hidden');
        introOverlay.style.display = 'none';
    }

    function mostrarAvisoPrevio() {
        const { introOverlay } = obtenerElementos();
        if (!introOverlay) return;

        introOverlay.style.display = 'flex';
        introOverlay.classList.remove('hidden');
    }

    if (!window.__cardioTimerBound) {
        window.__cardioTimerBound = true;

        document.addEventListener('click', (e) => {
            // Al dar clic en "Entendido, continuar", desaparece el aviso
            const acceptIntroBtn = e.target.closest('#btnAcceptCardioIntro');
            if (acceptIntroBtn) {
                e.preventDefault();
                ocultarAvisoPrevio();
                return;
            }

            // Botón Atrasar ejercicio
            const prevBtn = e.target.closest('#btnPrevExercise');
            if (prevBtn) {
                e.preventDefault();
                atrasarEjercicio();
                return;
            }

            // Botón Adelantar ejercicio
            const nextBtn = e.target.closest('#btnNextExercise');
            if (nextBtn) {
                e.preventDefault();
                adelantarEjercicio();
                return;
            }

            // Botón Play / Pausa
            const toggleBtn = e.target.closest('#btnTogglePlay');
            if (toggleBtn) {
                if (estaCorriendo) {
                    pausarTimer();
                } else {
                    iniciarTimer();
                }
                return;
            }

            // Botón Reiniciar
            const restartBtn = e.target.closest('#btnRestartTimer');
            if (restartBtn) {
                reiniciarEstadoRutina();
                return;
            }

            // Botón Repetir rutina desde pantalla de felicitaciones
            const repeatBtn = e.target.closest('#btnRepeatCardioRoutine');
            if (repeatBtn) {
                e.preventDefault();
                reiniciarEstadoRutina();
                iniciarTimer();
            }
        });
    }

    // Reiniciar cronómetro, rondas y mostrar el aviso inicial al cargar o reinyectar la vista
    reiniciarEstadoRutina();
    mostrarAvisoPrevio();
})();
