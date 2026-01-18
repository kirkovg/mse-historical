import fetch from 'node-fetch';
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';

const SYMBOL = 'KMB';
const START_YEAR = 2000;
const END_YEAR = new Date().getFullYear();
const DELAY_MS = 2000;

const RAW_DIR = './raw';
const OUT_FILE = './kmb_full_history.csv';

fs.mkdirSync(RAW_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchYear(year) {
    const from = `01.01.${year}`;
    const to = `31.12.${year}`;

    const url =
        'https://www.mse.mk/Indicies.aspx/stats/symbolhistory/' +
        `${SYMBOL}?FromDate=${from}&ToDate=${to}&Export=1`;

    console.log('Fetching', year);

    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
    });

    if (!res.ok) {
        throw new Error(
            `Request failed ${year}. Error: ${JSON.stringify(res)}`
        );
    }

    const text = await res.text();
    fs.writeFileSync(`${RAW_DIR}/${year}.csv`, text);
}

async function run() {
    for (let y = END_YEAR; y >= START_YEAR; y--) {
        await fetchYear(y);
        await sleep(DELAY_MS);
    }

    const rows = [];

    for (let y = START_YEAR; y <= END_YEAR; y++) {
        const file = `${RAW_DIR}/${y}.csv`;
        if (!fs.existsSync(file)) continue;

        const content = fs.readFileSync(file);
        const parsed = parse(content, {
            columns: true,
            skip_empty_lines: true,
        });

        for (const r of parsed) {
            rows.push(r);
        }
    }

    rows.sort((a, b) => new Date(a.Date) - new Date(b.Date));

    const output = stringify(rows, { header: true });
    fs.writeFileSync(OUT_FILE, output);

    console.log('Saved', OUT_FILE);
}

run();
