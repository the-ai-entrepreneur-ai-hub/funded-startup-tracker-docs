// Funded Startup Tracker — Node.js example
// Requires Node 18+ (built-in fetch)

const URL = 'https://george-the-developer--funded-startup-tracker.apify.actor';
const TOKEN = process.env.APIFY_TOKEN || 'your_token_here';

async function get(path) {
  const res = await fetch(`${URL}${path}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.json();
}

async function post(path, body) {
  const res = await fetch(`${URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function main() {
  // 1. Pull recent Series A in last 30 days
  const recent = await get('/recent?days=30&min_amount=1000000&stage=seriesA&limit=20');
  console.log('Recent funding events:', recent.count);
  for (const r of recent.results.slice(0, 5)) {
    console.log(`  ${r.company || '(unknown)'} | ${r.funding.latest_round || '-'} | $${r.funding.amount_usd}`);
  }

  // 2. Enrich one company
  const stripe = await get('/enrich?company=stripe.com&days=365');
  console.log('\nStripe enrichment:');
  console.log('  EDGAR filings:', stripe.edgar_filings?.length || 0);
  console.log('  Careers page:', stripe.hiring_signals?.careers_page_url || 'not found');

  // 3. Bulk enrich
  const bulk = await post('/enrich/bulk', {
    companies: ['stripe.com', 'anthropic.com', 'elevenlabs.io'],
  });
  console.log('\nBulk:', bulk.count, 'companies enriched, billable:', bulk.billable);
}

main().catch(console.error);
