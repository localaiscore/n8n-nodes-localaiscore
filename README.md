# @localaiscore/n8n-nodes-localaiscore

n8n node for [Local AI Score](https://localaiscore.com/). Local AI Score measures how often ChatGPT, Claude and Perplexity name a local business when customers ask for a recommendation. This node reads those results in your workflows.

Built and maintained by the company behind Local AI Score. The access is read-only: the node cannot start measurements or change anything.

## Installation

The package is not on npm yet. This note goes away with the first release.

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) for community nodes and enter `@localaiscore/n8n-nodes-localaiscore`.

## Operations

| Operation | Returns |
|---|---|
| Company: Get Many | One item per company or market in your account, with its ID |
| Report: Get Score | Share of AI answers that name the company, per AI, with range, rank, change and history |
| Report: Get Ranking | One item per company the AIs named, most named first |
| Report: Get Questions | One item per question, with how often it led to your company |
| Report: Get Cited Sites | One item per site that OpenAI and Claude cite |
| Report: Get Tasks | Open tasks, and what changed after finished ones |

## Credentials

1. Sign in at [localaiscore.com](https://localaiscore.com/login). You need an account with at least one finished measurement.
2. Open **Connect AI** and create a key. It starts with `las_` and is shown once.
3. In n8n, create a **Local AI Score API** credential and paste the key.

You can revoke the key on the same page at any time.

## Example

Send a message when the score really changed: **Schedule Trigger** (monthly) → **Local AI Score** (Report: Get Score) → **IF** `{{ $json.change.result }}` is `up` or `down` → **Slack** or **Send Email**.

AI answers vary. The field `change.result` only says `up` or `down` if the difference is larger than chance.

## Resources

- [API documentation](https://localaiscore.com/api/)
- [How we measure](https://localaiscore.com/methodology/)

## License

[MIT](LICENSE)
