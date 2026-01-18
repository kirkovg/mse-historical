import fs from 'fs';
import { parse } from 'csv-parse/sync';

const SYMBOL = process.env.SYMBOL;
if (!SYMBOL) {
    console.error('SYMBOL is not set');
    process.exit(1);
}

// Read CSV
const csvData = fs.readFileSync(`./generated/${SYMBOL}_history.csv`, 'utf-8');
const records = parse(csvData, {
    columns: true,
    skip_empty_lines: true,
}).map((r) => ({
    Date: new Date(r.Date.split('.').reverse().join('-')),
    Close: +r.Close,
}));

// Build HTML
const html = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${SYMBOL} Stock History</title>
<script src="https://d3js.org/d3.v7.min.js"></script>
<style>
  body { font-family: sans-serif; margin: 0; padding: 20px; }
  .axis path, .axis line { fill: none; stroke: #000; shape-rendering: crispEdges; }
  .tooltip { position: absolute; text-align: left; padding: 10px; background: rgba(0, 0, 0, 0.8); color: white; border-radius: 6px; pointer-events: none; font-size: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
  .tooltip strong { display: block; margin-bottom: 4px; font-size: 13px; }
  .tooltip .value { font-weight: bold; color: #ffd700; }
  svg { display: block; width: 100%; height: auto; }
</style>
</head>
<body>
<h2>${SYMBOL} Stock Price History</h2>
<svg></svg>
<script>
const data = ${JSON.stringify(records)};

const margin = {top: 20, right: 40, bottom: 40, left: 60},
      height = 500;

// Tooltip (created once)
const tooltip = d3.select("body").append("div").attr("class", "tooltip").style("opacity", 0);

function updateChart() {
  const containerWidth = window.innerWidth - 40; // Account for padding
  const width = containerWidth - margin.left - margin.right;

  // Remove existing chart elements
  d3.select("svg").selectAll("*").remove();

  // Update SVG dimensions
  const svg = d3.select("svg")
    .attr("width", containerWidth)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  const x = d3.scaleTime()
    .domain(d3.extent(data, d => new Date(d.Date)))
    .range([0, width]);

  const y = d3.scaleLinear()
    .domain([d3.min(data, d => d.Close) * 0.95, d3.max(data, d => d.Close) * 1.05])
    .range([height, 0]);

  svg.append("g")
    .attr("transform", "translate(0," + height + ")")
    .call(d3.axisBottom(x).tickFormat(d3.timeFormat("%b %Y")));

  svg.append("g")
    .call(d3.axisLeft(y));

  const line = d3.line()
    .x(d => x(new Date(d.Date)))
    .y(d => y(d.Close));

  svg.append("path")
    .datum(data)
    .attr("fill", "none")
    .attr("stroke", "steelblue")
    .attr("stroke-width", 2)
    .attr("d", line);

  svg.selectAll("circle")
    .data(data)
    .enter()
    .append("circle")
      .attr("cx", d => x(new Date(d.Date)))
      .attr("cy", d => y(d.Close))
      .attr("r", 3)
      .attr("fill", "orange")
      .attr("stroke", "darkorange")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).attr("r", 5).attr("stroke-width", 2);
        const date = new Date(d.Date);
        const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const closePrice = d.Close.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        tooltip.transition().duration(200).style("opacity", .9);
        tooltip.html('<strong>Date:</strong> ' + dateStr + '<br/>' + 
                     '<strong>Close Price:</strong> <span class="value">' + closePrice + '</span>')
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 50) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).attr("r", 3).attr("stroke-width", 1);
        tooltip.transition().duration(500).style("opacity", 0);
      });
}

// Initial render
updateChart();

// Update on window resize
let resizeTimer;
window.addEventListener("resize", function() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(updateChart, 250);
});
</script>
</body>
</html>
`;

// Save HTML
fs.writeFileSync(`./generated/${SYMBOL}_chart.html`, html);
console.log(`Interactive chart saved to ./generated/${SYMBOL}_chart.html`);
