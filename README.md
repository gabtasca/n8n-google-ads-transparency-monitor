# Monitor competitor Google Ads in Google Sheets with n8n

Track which creatives appear for competing brands without copying ads into a spreadsheet by hand. Search up to ten domains, company names or Google advertiser IDs in one country. The first run builds a baseline. Later runs append only previously unseen ads.

## See what changed

[![Tascora dashboard comparing two checks for amazon.com](demo/Tascora-Preview.png)](demo/Tascora-Demo.pdf)

**[View the one-page demo](demo/Tascora-Demo.pdf)** · [Download the interactive HTML](https://raw.githubusercontent.com/gabtasca/n8n-google-ads-transparency-monitor/main/demo/Tascora-Demo.html) (save and open locally)

Replay three simulated checks using 40 real US ads for amazon.com. The second check finds 10 creative IDs missing from the baseline. “New” means first detected by this monitor, regardless of launch date. The demo runs offline without API credits.

**[Download the workflow](Tascora.json)** · **[Ads header](Ads.csv)** · **[Summary header](Summary.csv)** · **[View the paid Actor on Apify](https://apify.com/tascora/google-ads-transparency-scraper)**

The template is free. Tascora publishes the paid Actor used by this workflow. You need your own paid Apify account, n8n instance and Google Sheets credentials. No API tokens or Actor source code are included. Both live calls and scheduling are off on import.

## Preview the results before connecting Apify

[View 20 real ads in a table](amazon-us-sample.csv) · [Download CSV](https://raw.githubusercontent.com/gabtasca/n8n-google-ads-transparency-monitor/main/amazon-us-sample.csv)

This is a nine-column preview, not the sheet header. Use **Ads.csv** and **Summary.csv** for setup.

### Example: which advertisers match amazon.com?

In the first 20 results of a US search on December 29, 2026, three advertisers appeared. All 20 were text ads. This sample illustrates attribution, not market share.

| Advertiser | Ads in sample | Example creative |
| --- | ---: | --- |
| Amazon.com Services LLC | 18 | [View on Google](https://adstransparency.google.com/advertiser/AR15974021587678527489/creative/CR00337581895434895361) |
| The Clorox Company | 1 | [View on Google](https://adstransparency.google.com/advertiser/AR06573047774051303425/creative/CR02220817714908233729) |
| VC ONE VENTURES PRIVATE LIMITED | 1 | [View on Google](https://adstransparency.google.com/advertiser/AR00988840980666908673/creative/CR13831651261453172737) |

A domain match does not establish ownership. To follow just one advertiser, copy its advertiser ID from the results and search by that ID.

## Try a small search

Set the domain to `amazon.com`, country to `US` and total limit to **40**. At default memory, 40 results cost about **$0.028** including the start fee. Results change over time.

## Set up a first run

1. Import Ads.csv into a private Google spreadsheet. Name the tab **Ads** and keep all 15 headers in A1 through O1. Import Summary.csv into a second tab named **Summary** (A1:S1). Upgrading? Keep all existing Ads rows, add `monitorStatus` to O1 and create Summary. Give the connected Google account edit access.
2. Download the raw Tascora.json file and use **Import from File** in n8n. The workflow uses built-in nodes.
3. Select the same Google Sheets OAuth2 credential on **Read Ads**, **Append summary** and **Append to Ads**. For self-hosted OAuth, enable the Google Sheets API in your Google project.
4. Create an n8n Header Auth credential with name `Authorization` and value `Bearer YOUR_APIFY_TOKEN`. Select it on **Tascora Google Ads**, **Check Apify status**, **Fetch summary** and **Fetch ads**. Never paste a token in the workflow or spreadsheet.
5. Edit **Configure**. Set sheetId to the part of the spreadsheet URL between `/d/` and `/edit`. Replace the demo domains. To search only by name, set domains to an empty array and brandNames to `['Nike']`. For a precise match use advertiserIds with IDs beginning with AR. Names may resolve to a different legal entity.
6. Set monitorId, region, limit and budgetUsd. Keep a dedicated ID and spreadsheet for each search. Change ID when changing filters, targets or limits. Optional dates, format and platform values follow the [Actor input schema](https://apify.com/tascora/google-ads-transparency-scraper/input-schema). Start with 40 ads and a 0.03 cap. Change allowLive to true only when ready to incur charges. Execute manually and review both tabs.
7. For daily monitoring, enable **Daily at 09:00** and activate the workflow. The timezone is America/Sao_Paulo. Avoid overlapping runs on the same sheet.

## Cost controls

| Total result limit | Suggested cap per run | 30 runs at the cap |
|---|---|---|
| 40 | $0.03 | $0.90 |
| 1,000 (default) | $0.70 | $21.00 |
| 5,000 | $3.46 | $103.80 |

The Actor charges $0.69 per 1,000 delivered ads plus a start fee. Previously seen results may be billed again before deduplication. These caps exclude subscriptions and n8n hosting. A cap applies to one run, not the whole month.

## What gets saved

The workflow checks both sheet headers, starts one asynchronous Actor run, checks its status every 20 seconds and fetches results after success. Allow up to 30 minutes in n8n. New rows are sent in batches of 250 as raw values. For name and ID searches the domain may be blank. Use searchTarget and searchType to trace the query.

Each country, advertiser ID and creative ID combination appears once. Observed time means first discovery by this workflow. It does not update existing rows, infer spend or detect removals. Results are a sample. Summary records even empty or unchanged searches. Blocked searches stop with an error. Summary is written before Ads, so verify both tabs after a failure.

**Summary** includes a narrative, format breakdown, top 10 advertisers, concentration, first appearances in seven days, median observed days and changes since the previous successful nonempty sample. NEW means unseen in up to 30 earlier samples. SEEN means present last time. RETURNING means seen earlier but absent last time. BASELINE establishes history. Missing ads may still be active. EMPTY and INCOMPLETE do not advance history.

**Ads** keeps the status at first insertion. Filter monitorStatus by NEW to find discoveries. Counts can differ because Sheets deduplicates against its entire archive. Do not also schedule the same monitor in Apify.

 The workflow reads the existing sheet on each run, so archive large histories with care.

If the workflow stops after starting the Actor, inspect the Apify run and sheet before restarting. A new start can incur another charge. An empty dataset may also indicate a plan or budget issue. Check the Actor OUTPUT record.

## Offline checks

Run `node test.cjs` with Node.js 24 to exercise validation, simulated run states and 5,000-row batching without network requests.

The workflow passed validation with `@n8n/workflow-sdk` 1.7.3. Importing and exporting it preserved all 20 nodes, their parameters and connections. A live end-to-end run with Apify and Google Sheets is still unverified.
