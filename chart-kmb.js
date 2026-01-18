import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';

const WIDTH = 1200;
const HEIGHT = 600;
const INPUT = './kmb_full_history.csv';
const OUTPUT = './kmb_price_chart.png';

const csv = fs.readFileSync(INPUT);
const data = parse(csv, {
    columns: true,
    skip_empty_lines: true,
});

const labels = data.map((r) => r.Date);
const prices = data.map((r) => Number(r.Close));

const chartJSNodeCanvas = new ChartJSNodeCanvas({
    width: WIDTH,
    height: HEIGHT,
});

const config = {
    type: 'line',
    data: {
        labels,
        datasets: [
            {
                label: 'KMB Close Price',
                data: prices,
                borderWidth: 1,
                pointRadius: 0,
            },
        ],
    },
    options: {
        scales: {
            x: { display: false },
        },
    },
};

const image = await chartJSNodeCanvas.renderToBuffer(config);
fs.writeFileSync(OUTPUT, image);

console.log('Chart saved', OUTPUT);
