# Funded Startup Tracker

![Sketch-note formula](covers/sketchnote-formula.png)

[![Apify Actor](https://img.shields.io/badge/Apify-Actor-blue)](https://apify.com/george.the.developer/funded-startup-tracker?fpr=bbquoh)
[![Pay Per Event](https://img.shields.io/badge/Pricing-Pay%20Per%20Result-green)](#pricing)
[![Source](https://img.shields.io/badge/Sources-TechCrunch%20%2B%20SEC%20EDGAR-orange)](#data-sources)

A standby API on Apify that surfaces funded startups with parsed amount, round, investors, founders, and hiring signals. Cross-references TechCrunch funding announcements with SEC EDGAR Form D private placement filings. Pay per record, no monthly seat license.

Built for SDR teams selling into newly funded startups (Brex, Ramp, Vanta, Mercury, Modern Treasury, Stripe Atlas, Carta), VC scouts mapping competitive deals, and recruiters tracking who is hiring after a raise.

## Why this exists

Crunchbase Pro is $99/mo per seat. A 5-person SDR team is $495/mo before they pull a single record. Tracxn is enterprise-only. Growth List sells one-time CSV dumps. Public TechCrunch and SEC data is free, but nobody ties the funding announcement to a parsed amount, round letter, lead investor, careers page, and EDGAR Form D in one call.

This actor does that. One request returns a structured record. You pay $0.04 for a feed event, $0.10 for a fully-enriched company.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Service info |
| GET | `/health` | Health probe |
| GET | `/recent?days=30&min_amount=1000000&stage=seriesA&limit=50` | Recent funding events from TechCrunch venture + fundraising RSS feeds |
| GET | `/enrich?company=stripe.com&days=365` | Single-company enrichment (funding history + EDGAR cross-ref + careers signals) |
| POST | `/enrich/bulk` | Bulk enrich up to 25 companies in one request |

## Pricing

| Event | Price | Description |
|-------|-------|-------------|
| `funding-event` | $0.04 | One funded startup record from TechCrunch or SEC EDGAR with parsed amount, round, investors |
| `startup-enriched` | $0.10 | Funded company with founders, hiring signals, and cross-referenced sources |

Test-payload short-circuit (`example.com`, `test.com`, `_test=true`) returns a mocked response and is not charged.

## Architecture

```mermaid
flowchart LR
  A[Client request] --> B[Apify Standby HTTP]
  B --> C{Route}
  C -->|/recent| D[TechCrunch RSS feeds]
  C -->|/enrich| E[Multi-source fusion]
  D --> F[XML parser]
  F --> G[Funding NLP regex]
  E --> D
  E --> H[SEC EDGAR Form D search]
  E --> I[Careers page heuristic]
  G --> J[Unified record]
  H --> J
  I --> J
  J --> K[Charge: funding-event or startup-enriched]
  K --> L[JSON response]
```

## Data sources

**TechCrunch venture + fundraising feeds**
- `techcrunch.com/category/venture/feed/`
- `techcrunch.com/category/fundraising/feed/`
- Open RSS, no auth, no Cloudflare on the feed itself
- Funding NLP: regex extracts amount (`$X million`/`$X.YB`), round (`Series A`, `Seed`), lead investor (`led by`), participation (`with participation from`)

**SEC EDGAR Form D**
- `efts.sec.gov/LATEST/search-index?q=&forms=D&dateRange=custom`
- US private placement disclosures (Reg D Rule 506)
- Returns CIK, accession number, filing date, document URL

## Output schema

Per record:

```json
{
  "company": "Acme",
  "domain": "acme.com",
  "funding": {
    "latest_round": "Series A",
    "amount_usd": 12000000,
    "announced_at": "2026-04-22",
    "lead_investor": "Andreessen Horowitz",
    "all_investors": ["Andreessen Horowitz", "Sequoia Capital"],
    "total_raised_usd": null,
    "source_url": "https://techcrunch.com/...",
    "source_type": "techcrunch",
    "confidence": 0.95
  },
  "company_data": {
    "industry": null,
    "headcount_est": null,
    "hq_location": null,
    "founded_year": null,
    "description": null,
    "website": "https://acme.com"
  },
  "founders": [],
  "hiring_signals": {
    "open_roles_count": 7,
    "key_hires_recent": [],
    "careers_page_url": "https://acme.com/careers"
  },
  "socials": {
    "linkedin_company": null,
    "twitter": null
  }
}
```

Fields that are not yet populated by v1 are returned as `null` rather than fabricated. v2 will fill founder LinkedIn URLs and richer company-data via Wellfound + LinkedIn JSON-LD.

## Use cases

1. SDR daily ritual: "who got funded yesterday and who do I email today?" via `/recent?days=1&min_amount=1000000`
2. Vertical SaaS targeting: pull all Series A AI infrastructure rounds in last 90 days, dump into Outreach or Salesloft
3. VC competitive intelligence: track who Sequoia / a16z / Founders Fund led this quarter
4. Recruiter outbound: find startups that just raised and have open Engineering Manager roles
5. M&A scout: monitor growth-stage rounds in your industry vertical

## Examples

See `examples/` directory for curl, Node.js, and Python clients.

## License

MIT. Use the data however you like. The actor source itself is closed; this repo is the public docs surface.

## Author

Built by [George The Developer](https://apify.com/george.the.developer?fpr=bbquoh). Part of a portfolio of standby APIs on Apify Store: Email Validator, WHOIS Lookup, Company Enrichment, Website Intelligence, AI Content Detector, URL Metadata Extractor, ATS Hire-Trigger Intent Scraper, Shopify DTC Brand Discovery.
