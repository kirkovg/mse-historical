import fetch from 'node-fetch';
import jsdom from 'jsdom';
import fs from 'fs';

const { JSDOM } = jsdom;

const SYMBOL = process.env.SYMBOL;
if (!SYMBOL) {
    console.error('SYMBOL is not set');
    process.exit(1);
}
const START_YEAR = 2000;
const END_YEAR = new Date().getFullYear() - 1; // fetch only complete years

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];

async function fetchYear(year) {
    const from = `01.01.${year}`;
    const to = `31.12.${year}`;
    const url = `https://www.mse.mk/mk/stats/symbolhistory/${SYMBOL}?FromDate=${from}&ToDate=${to}`;

    console.log('Fetching', year);

    try {
        const res = await fetch(url);
        const html = await res.text();

        const dom = new JSDOM(html);
        const table = dom.window.document.querySelector('table');

        if (!table) {
            console.log('No table for', year, '- skipping');
            return;
        }

        const rows = [...table.querySelectorAll('tr')];

        for (const tr of rows.slice(1)) {
            const cols = [...tr.querySelectorAll('td')].map((td) =>
                td.textContent.trim()
            );
            if (cols.length < 2) continue;

            // Remove thousand separators and convert decimal comma to dot
            let close = cols[1].replace(/\./g, '').replace(',', '.');

            results.push({
                Date: cols[0],
                Close: close,
            });
        }
    } catch (err) {
        console.log('Error fetching year', year, err.message);
    }

    // Delay to avoid server overload
    await sleep(1000);
}

async function run() {
    for (let y = END_YEAR; y >= START_YEAR; y--) {
        await fetchYear(y);
    }

    // Sort by date ascending
    results.sort(
        (a, b) =>
            new Date(a.Date.split('.').reverse().join('-')) -
            new Date(b.Date.split('.').reverse().join('-'))
    );

    // Write CSV
    const lines = ['Date,Close', ...results.map((r) => `${r.Date},${r.Close}`)];
    fs.writeFileSync(`./generated/${SYMBOL}_history.csv`, lines.join('\n'));

    console.log(`Saved ./generated/${SYMBOL}_history.csv`);
}

run();
