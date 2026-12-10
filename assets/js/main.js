const theme = document.querySelector('#theme'); const menu = document.querySelector('#menu'); const nav = document.querySelector('#links'); let saved; try { saved = localStorage.getItem('hiprc-theme') } catch { } function apply(value) { document.documentElement.dataset.theme = value; theme.setAttribute('aria-pressed', String(value === 'dark')); } apply(saved === 'dark' || saved === 'light' ? saved : 'light'); theme.addEventListener('click', () => { const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; apply(value); try { localStorage.setItem('hiprc-theme', value) } catch { } }); function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false') } menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)) }); nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu() }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus() } });
/* =========================================
   External links — open in a new tab
   ========================================= */

document.querySelectorAll('a[href]').forEach(link => {

    const href = link.getAttribute('href').trim();

    // Ignore internal anchors and special links
    if (
        !href ||
        href.startsWith('#') ||
        /^(mailto:|tel:|javascript:)/i.test(href)
    ) {
        return;
    }

    try {
        const url = new URL(href, window.location.href);

        if (!['http:', 'https:'].includes(url.protocol)) {
            return;
        }

        // Identify internal website links
        const isInternal =
            url.origin === window.location.origin ||
            url.hostname === 'hiprc.github.io';

        if (!isInternal) {
            link.setAttribute('target', '_blank');

            link.relList.add('noopener', 'noreferrer');
        }

    } catch {
        // Ignore invalid URLs
    }
});