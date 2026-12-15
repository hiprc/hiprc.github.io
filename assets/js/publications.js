/* =========================================
   HiPRC Publications
   Search, Filters and BibTeX Citation
   ========================================= */

const q = document.querySelector('#query');
const k = document.querySelector('#kind');
const y = document.querySelector('#year');

const rows = [...document.querySelectorAll('.catalog-item')];


/* Publication search and filters */

function filter() {
    let n = 0;

    for (const r of rows) {
        r.hidden = !(
            r.textContent.toLowerCase()
                .includes(q.value.trim().toLowerCase()) &&
            (!k.value || r.dataset.type === k.value) &&
            (!y.value || (r.dataset.year || 'unknown') === y.value)
        );

        if (!r.hidden) n++;
    }

    document.querySelector('#count').textContent =
        `${n} of ${rows.length} entries`;
}

[q, k, y].forEach(x =>
    x.addEventListener('input', filter)
);


/* BibTeX utilities */

function cleanText(text) {
    return text.replace(/\s+/g, ' ').trim();
}

function escapeBibTeX(text) {
    return text
        .replace(/\\/g, '\\textbackslash{}')
        .replace(/[&%$#_]/g, '\\$&');
}

function cleanKey(text) {
    return text.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toLowerCase();
}

const usedKeys = new Set();


/* Generate BibTeX from publication details */

function generateBibTeX(row) {

    const citation = cleanText(
        row.querySelector('.citation').textContent
    );

    const type = row.dataset.type || '';
    const year = row.dataset.year || '';

    const typeMap = {
        'Book chapter': 'incollection',
        'Journal': 'article',
        'Conference': 'inproceedings',
        'Book': 'book',
        'Monograph': 'book'
    };

    let entryType = typeMap[type] || 'misc';

    const match = citation.match(
        /^(.*?)["“]([^"”]+)["”]\s*,?\s*(.*)$/
    );

    let authors = '';
    let title = '';
    let details = '';

    if (match) {
        authors = match[1]
            .replace(/,\s*$/, '')
            .trim();

        title = match[2].trim();
        details = match[3].trim();
    } else {
        entryType = 'misc';
        details = citation;
    }


    /* Format author names */

    const authorList = authors
        .replace(/,\s*and\s+/gi, ', ')
        .replace(/\s+and\s+/gi, ', ')
        .split(',')
        .map(a => a.trim())
        .filter(a =>
            a && !/^(member|senior member|student member|ieee)$/i.test(a)
        );

    const formattedAuthors = authorList.join(' and ');


    /* Generate unique citation key */

    const firstAuthor = authorList[0] || 'hiprc';

    const surname = firstAuthor
        .split(/\s+/)
        .pop();

    const firstWord = title
        .split(/\s+/)
        .find(word =>
            !/^(a|an|the|of|on|for|in|and|to)$/i.test(word)
        ) || 'publication';

    const baseKey =
        cleanKey(surname) +
        (year || 'nd') +
        cleanKey(firstWord);

    let key = baseKey;
    let suffix = 2;

    while (usedKeys.has(key)) {
        key = baseKey + suffix++;
    }

    usedKeys.add(key);


    /* Extract available metadata */

    const volume = details.match(
        /\b(?:volume|vol\.?)\s*:?\s*(\d+)/i
    );

    const issue = details.match(
        /\b(?:issue|number|no\.)\s*:?\s*(\d+)/i
    );

    const pages = details.match(
        /\b(?:pp?\.?|pages)\s*:?\s*(\d+)(?:\s*[-–—]+\s*(\d+))?/i
    );

    const articleNumber = details.match(
        /\bArticle\s+(?:No\.?|Number)\s*:?\s*(\d+)/i
    );

    const doi = details.match(
        /\b10\.\d{4,9}\/[^\s<>"{}]+/i
    );

    const accepted = /\(Accepted\)/i.test(details);


    /* Extract publication venue */

    let venue = details
        .replace(/^in\s+/i, '')
        .split(
            /\b(?:volume|vol\.?|issue|article\s+no\.?|pp?\.?|pages)\s*:?\s*/i
        )[0]
        .replace(/\(Accepted\)/gi, '')
        .replace(/,\s*(?:19|20)\d{2}\s*$/, '')
        .replace(/[,\s]+$/, '')
        .trim();


    /* Extract publisher for book chapters */

    let publisher = '';

    if (entryType === 'incollection' ||
        entryType === 'book') {

        const publisherMatch = venue.match(
            /,\s*((?:Springer|Elsevier|Wiley|CRC Press|Taylor & Francis|Cambridge University Press|Oxford University Press).*)$/i
        );

        if (publisherMatch) {
            publisher = publisherMatch[1].trim();

            venue = venue
                .slice(0, publisherMatch.index)
                .trim();
        }
    }


    /* Construct BibTeX fields */

    const fields = [];

    function addField(name, value) {
        if (value) {
            fields.push(
                `  ${name.padEnd(10)} = {${escapeBibTeX(value)}}`
            );
        }
    }

    addField('author', formattedAuthors);
    addField('title', title);

    if (entryType === 'article') {
        addField('journal', venue);
    }

    if (entryType === 'inproceedings' ||
        entryType === 'incollection') {
        addField('booktitle', venue);
    }

    addField('publisher', publisher);
    addField('year', year);

    if (volume) {
        addField('volume', volume[1]);
    }

    if (issue) {
        addField('number', issue[1]);
    }

    if (pages) {
        addField(
            'pages',
            pages[2]
                ? `${pages[1]}--${pages[2]}`
                : pages[1]
        );
    }

    if (articleNumber) {
        addField('eid', articleNumber[1]);
    }

    if (doi) {
        addField('doi', doi[0].replace(/[.,;]+$/, ''));
    }

    if (accepted) {
        addField('note', 'Accepted');
    }

    if (entryType === 'misc') {
        addField('howpublished', citation);
    }

    return `@${entryType}{${key},\n${fields.join(',\n')}\n}`;
}


/* Copy BibTeX to clipboard */

async function copyBibTeX(text) {

    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return;
        } catch {
            // Use fallback below.
        }
    }

    const textarea = document.createElement('textarea');

    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';

    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand('copy');

    textarea.remove();

    if (!copied) {
        throw new Error('Clipboard unavailable');
    }
}


/* Initialize publication buttons */

rows.forEach(row => {

    const button = row.querySelector('.copy');

    if (!button) return;

    const bibtex = generateBibTeX(row);

    button.textContent = 'Copy BibTeX';
    button.title = 'Copy BibTeX citation to clipboard';

    button.addEventListener('click', async () => {

        try {
            await copyBibTeX(bibtex);

            button.textContent = 'BibTeX copied!';

        } catch {
            button.textContent = 'Copy failed';
        }

        setTimeout(() => {
            button.textContent = 'Copy BibTeX';
        }, 1800);

    });

});