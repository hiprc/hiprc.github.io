const search=document.querySelector('#person-search'),category=document.querySelector('#person-category'),status=document.querySelector('#people-status');function filterPeople(){let count=0;const q=search.value.trim().toLowerCase();document.querySelectorAll('.people-group').forEach(group=>{let n=0;group.querySelectorAll('.person').forEach(card=>{const show=(category.value==='all'||category.value===group.dataset.group)&&card.textContent.toLowerCase().includes(q);card.hidden=!show;if(show)n++});group.hidden=n===0;count+=n});status.textContent=`${count} matching entries`; }search.addEventListener('input',filterPeople);category.addEventListener('change',filterPeople);filterPeople();document.querySelectorAll('.portrait').forEach(img=>{const hide=()=>{img.hidden=true;img.style.display='none'};img.addEventListener('error',hide);if(img.complete&&!img.naturalWidth)hide()});

/* ===== Direct navigation to individual profile cards ===== */

function scrollToPersonProfile() {
    const profileId = window.location.hash.substring(1);

    if (!profileId) return;

    const profile = document.getElementById(profileId);

    if (!profile) return;

    // Reset search and category filters.
    const searchBox = document.querySelector('#person-search');
    const categoryBox = document.querySelector('#person-category');

    if (searchBox) searchBox.value = '';
    if (categoryBox) categoryBox.value = 'all';

    if (typeof filterPeople === 'function') {
        filterPeople();
    }

    // Calculate the actual header height.
    const header = document.querySelector('header.header');
    const offset = header ? header.offsetHeight + 25 : 110;

    const position =
        profile.getBoundingClientRect().top +
        window.scrollY -
        offset;

    window.scrollTo({
        top: position,
        behavior: 'instant'
    });
}

// Scroll after all page resources have loaded.
if (document.readyState === 'complete') {
    scrollToPersonProfile();
} else {
    window.addEventListener('load', scrollToPersonProfile);
}

// Handle profile navigation within the People page.
window.addEventListener('hashchange', scrollToPersonProfile);

