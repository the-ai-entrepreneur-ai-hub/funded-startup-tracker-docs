#!/usr/bin/env python3
"""Funded Startup Tracker — Python example."""
import os
import requests

URL = "https://george-the-developer--funded-startup-tracker.apify.actor"
TOKEN = os.environ.get("APIFY_TOKEN", "your_token_here")
HEADERS = {"Authorization": f"Bearer {TOKEN}"}


def get(path: str):
    r = requests.get(f"{URL}{path}", headers=HEADERS, timeout=120)
    r.raise_for_status()
    return r.json()


def post(path: str, body: dict):
    r = requests.post(f"{URL}{path}", headers=HEADERS, json=body, timeout=120)
    r.raise_for_status()
    return r.json()


def main():
    # 1. Pull recent Series A
    recent = get("/recent?days=30&min_amount=1000000&stage=seriesA&limit=20")
    print(f"Recent funding events: {recent['count']}")
    for r in recent["results"][:5]:
        funding = r.get("funding", {})
        print(f"  {r.get('company') or '(unknown)':<25} | {funding.get('latest_round') or '-':<10} | ${funding.get('amount_usd')}")

    # 2. Enrich one
    stripe = get("/enrich?company=stripe.com&days=365")
    print("\nStripe enrichment:")
    print(f"  EDGAR filings: {len(stripe.get('edgar_filings', []))}")
    print(f"  Careers page: {stripe.get('hiring_signals', {}).get('careers_page_url') or 'not found'}")

    # 3. Bulk
    bulk = post("/enrich/bulk", {"companies": ["stripe.com", "anthropic.com", "elevenlabs.io"]})
    print(f"\nBulk: {bulk['count']} companies enriched, billable: {bulk['billable']}")


if __name__ == "__main__":
    main()
