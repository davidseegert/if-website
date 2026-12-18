// Navigation interaction
// Run after DOM load
document.addEventListener('DOMContentLoaded', () => {
    let header = document.querySelector('#header');
    let navToggle = document.querySelector('#nav-toggle');
    let nav = document.querySelector('#nav');

    function updateHeaderHeight() {
        if (!header) {
            return;
        }
        const height = Math.round(header.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--if-header-height', `${height}px`);
    }

    if (header) {
        updateHeaderHeight();
        window.addEventListener('resize', updateHeaderHeight);
        if ('ResizeObserver' in window) {
            new ResizeObserver(updateHeaderHeight).observe(header);
        }
    }

    if (navToggle && nav) {
        navToggle.onclick = () => {
            nav.classList.toggle('hidden-mobile');
            navToggle.classList.toggle('active');
        };
    }

    let sidebarClose = document.querySelector('.sidebar-close');
    let sidebarOpen = document.querySelector('.sidebar-open');
    let sidebar = document.querySelector('.sidebar');


    if (sidebar != null && sidebarClose != null && sidebarClose != null) {
        sidebarClose.onclick = () => {
            sidebar.classList.add('hidden-mobile');
        };

        sidebarOpen.onclick = () => {
            sidebar.classList.remove('hidden-mobile');
        };

    }

});




