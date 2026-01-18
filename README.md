# MSE Historical Stock Data

A Node.js application to fetch historical stock data from the Macedonian Stock Exchange (MSE) and generate interactive charts using D3.js.

## Features

-   Fetch historical stock data from MSE for any symbol
-   Generate interactive, responsive charts with hover tooltips
-   Full-screen responsive design
-   Date and price information on hover

## Prerequisites

-   Node.js (v14 or higher)
-   npm

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

## Usage

The application consists of two main scripts:

1. **Fetch historical data** - Downloads stock data from MSE
2. **Generate chart** - Creates an interactive HTML chart

### Setting Environment Variables

Both scripts require the `SYMBOL` environment variable to specify which stock symbol to process.

#### Option 1: Using npm scripts (default: KMB)

The `package.json` includes scripts with `SYMBOL=KMB` set by default:

```bash
npm run fetch    # Fetches data for KMB symbol
npm run chart    # Generates chart for KMB symbol
```

#### Option 2: Setting SYMBOL environment variable directly

You can set the `SYMBOL` environment variable in different ways depending on your operating system:

**Linux/macOS:**

```bash
export SYMBOL=KMB
node fetch-data.js
node chart-data.js
```

Or inline:

```bash
SYMBOL=KMB node fetch-data.js
SYMBOL=KMB node chart-data.js
```

**Windows (Command Prompt):**

```cmd
set SYMBOL=KMB
node fetch-data.js
node chart-data.js
```

**Windows (PowerShell):**

```powershell
$env:SYMBOL="KMB"
node fetch-data.js
node chart-data.js
```

#### Step 1: Fetch Historical Data

Fetch historical stock data for a specific symbol:

```bash
# Using npm script (defaults to KMB)
npm run fetch

# Or with custom symbol
SYMBOL=YOUR_SYMBOL node fetch-data.js
```

This will:

-   Fetch data from year 2000 to the previous complete year
-   Save the data to `./generated/{SYMBOL}_history.csv`
-   Display progress in the console

**Note:** The script includes a 1-second delay between requests to avoid overloading the server.

#### Step 2: Generate Chart

Generate an interactive HTML chart from the fetched data:

```bash
# Using npm script (defaults to KMB)
npm run chart

# Or with custom symbol
SYMBOL=YOUR_SYMBOL node chart-data.js
```

This will:

-   Read the CSV file from `./generated/{SYMBOL}_history.csv`
-   Generate an interactive chart
-   Save it to `./generated/{SYMBOL}_chart.html`

#### Step 3: View the Chart

Open the generated HTML file in your web browser:

```bash
# macOS
open ./generated/KMB_chart.html

# Linux
xdg-open ./generated/KMB_chart.html

# Windows
start ./generated/KMB_chart.html
```

Or simply double-click the HTML file in your file explorer.

## Example: Working with Different Symbols

To fetch and chart data for a different symbol (e.g., "TEL"):

```bash
# Fetch data for TEL
SYMBOL=TEL node fetch-data.js

# Generate chart for TEL
SYMBOL=TEL node chart-data.js

# View the chart
open ./generated/TEL_chart.html
```

## Troubleshooting

### "SYMBOL is not set" error

Make sure you've set the `SYMBOL` environment variable before running the scripts:

```bash
export SYMBOL=YOUR_SYMBOL  # Linux/macOS
# or
set SYMBOL=YOUR_SYMBOL      # Windows CMD
```

### "No table for {year}" message

This is normal - it means there's no data available for that year. The script will continue with other years.

### Chart not displaying

Make sure you've run `fetch-data.js` first to generate the CSV file that `chart-data.js` reads.
