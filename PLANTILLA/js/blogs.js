// ==========================================
// SCRIPT DE LA VISTA DE BLOGS (SPA COMPATIBLE)
// ==========================================

if (!window.__blogsViewBound) {
    window.__blogsViewBound = true;

    document.addEventListener('click', (e) => {
        const btnToggle = e.target.closest('#btnTopMenuToggle');
        const menu = document.getElementById('topDropdownMenu');

        if (!menu) return;

        if (btnToggle) {
            e.stopPropagation();
            menu.classList.toggle('active');
            return;
        }

        if (menu.contains(e.target)) return;
        menu.classList.remove('active');
    });
}
