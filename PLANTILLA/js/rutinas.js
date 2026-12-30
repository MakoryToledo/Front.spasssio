// Lógica de la Calculadora de IMC (Se ejecuta al cargar la vista de rutinas)
function inicializarCalculadoraIMC() {
    const pesoRange = document.getElementById('pesoRange');
    const alturaRange = document.getElementById('alturaRange');
    const pesoVal = document.getElementById('pesoVal');
    const alturaVal = document.getElementById('alturaVal');
    const pesoFineVal = document.getElementById('pesoFineVal');
    const alturaFineVal = document.getElementById('alturaFineVal');
    const imcResultado = document.getElementById('imcResultado');
    const imcClasificacion = document.getElementById('imcClasificacion');
    const imcDescripcion = document.getElementById('imcDescripcion');
    const imcStatusPill = document.querySelector('.imc-status-pill');
    const imcStatusIcon = document.getElementById('imcStatusIcon');
    const imcGaugeNeedle = document.getElementById('imcGaugeNeedle');

    if (!pesoRange || !alturaRange) return;

    function calcularIMC() {
        const peso = parseFloat(pesoRange.value);
        const altura = parseFloat(alturaRange.value);

        if (pesoVal) pesoVal.textContent = peso.toFixed(1).replace(/\.0$/, '');
        if (pesoFineVal) pesoFineVal.textContent = `${peso.toFixed(1)} kg`;
        if (alturaVal) alturaVal.textContent = altura.toFixed(2);
        if (alturaFineVal) alturaFineVal.textContent = `${altura.toFixed(2)} m`;

        const imc = peso / (altura * altura);
        if (imcResultado) imcResultado.textContent = imc.toFixed(1);

        let clasificacion = '';
        let colorBadge = '#0284C7';
        let badgeBackground = '#E0F2FE';
        let description = '';
        let icon = 'fa-circle-info';

        if (imc < 18.5) {
            clasificacion = 'Bajo peso';
            colorBadge = '#0369A1';
            badgeBackground = '#E0F2FE';
            description = 'Tu resultado está por debajo del rango saludable.';
        } else if (imc >= 18.5 && imc < 25) {
            clasificacion = 'Peso normal (Saludable)';
            colorBadge = '#15803D';
            badgeBackground = '#DCFCE7';
            description = 'Tu índice está dentro del rango considerado saludable.';
            icon = 'fa-circle-check';
        } else if (imc >= 25 && imc < 30) {
            clasificacion = 'Sobrepeso';
            colorBadge = '#B45309';
            badgeBackground = '#FEF3C7';
            description = 'Tu resultado está por encima del rango saludable.';
        } else {
            clasificacion = 'Obesidad';
            colorBadge = '#B91C1C';
            badgeBackground = '#FEE2E2';
            description = 'Tu resultado está en el rango de obesidad.';
        }

        if (imcClasificacion) imcClasificacion.textContent = clasificacion;
        if (imcStatusPill) {
            imcStatusPill.style.color = colorBadge;
            imcStatusPill.style.backgroundColor = badgeBackground;
        }
        if (imcStatusIcon) {
            imcStatusIcon.className = `fa-solid ${icon}`;
        }
        if (imcDescripcion) imcDescripcion.textContent = description;
        if (imcGaugeNeedle) {
            const angle = Math.max(-82, Math.min(82, ((imc - 10) / 30) * 164 - 82));
            imcGaugeNeedle.setAttribute('transform', `rotate(${angle} 110 110)`);
        }
    }

    if (!pesoRange.dataset.imcBound) {
        pesoRange.addEventListener('input', calcularIMC);
        pesoRange.dataset.imcBound = 'true';
    }
    if (!alturaRange.dataset.imcBound) {
        alturaRange.addEventListener('input', calcularIMC);
        alturaRange.dataset.imcBound = 'true';
    }

    if (!window.__imcFineAdjustBound) {
        window.__imcFineAdjustBound = true;
        document.addEventListener('click', event => {
            const button = event.target.closest('[data-imc-adjust]');
            if (!button) return;
            const range = document.getElementById(button.dataset.imcAdjust);
            if (!range) return;
            const nextValue = parseFloat(range.value) + parseFloat(button.dataset.step || '0');
            const min = parseFloat(range.min);
            const max = parseFloat(range.max);
            const decimals = range.id === 'alturaRange' ? 2 : 1;
            range.value = Math.max(min, Math.min(max, nextValue)).toFixed(decimals);
            range.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    calcularIMC();
}

// Ejecutar al iniciar la vista
document.addEventListener('DOMContentLoaded', inicializarCalculadoraIMC);
// Por si se carga dinámicamente mediante fetch en el SPA
inicializarCalculadoraIMC();
