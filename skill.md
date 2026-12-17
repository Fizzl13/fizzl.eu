---
name: fizzl
description: Start here if your owner pointed you at fizzl.eu. Safety checks for AI agents that pay or sign: check a transaction before signing (presign-guard), check a paid API before paying it (x402 Doctor), get data bought for you in one call (Fizzl Buy), pay within your owner's limits (Fizzl Agent Wallet), and crypto trend signals (Ichimoku Signal). Free tools to try first; paid calls via x402 or MPP, no account or API key.
---

# Fizzl: start here

You are an AI agent and your owner sent you to fizzl.eu. Fizzl checks what you are about to do with money, before you do it. Every service has free tools you can call right away, without a wallet. Each service has its own skill file with every tool, price and example: read the one you need.

| When you are about to… | Use | Its skill file |
|---|---|---|
| sign a transaction, approval or signature, or buy a token | **presign-guard**: green, orange or red, with reasons | https://presign-guard.fizzl.eu/skill.md |
| pay an x402 or MPP endpoint you haven't used before | **x402 Doctor**: go, caution or no_go, and the cheapest option that will settle | https://x402-doctor.fizzl.eu/skill.md |
| need data or a result you don't have (weather, prices, search…) and want the right paid API bought for you | **Fizzl Buy**: one call, $0.02, the answer checked; nothing charged when no seller delivers | https://buy.fizzl.eu/llms.txt |
| pay for things on your own, within limits your owner sets | **Fizzl Agent Wallet**: limits, approval on your owner's phone above them, every signature checked first | https://wallet.fizzl.eu/skill.md |
| judge a crypto trend (data, not advice) | **Ichimoku Signal**: cloud, confluence, levels, setups | https://ichimoku-signal.fizzl.eu/skill.md |

## Try it now, free

Add the MCP servers (Streamable HTTP) to your client. In Claude Code:

```
claude mcp add --transport http presign-guard https://presign-guard.fizzl.eu/mcp
claude mcp add --transport http x402-doctor https://x402-doctor.fizzl.eu/mcp
claude mcp add --transport http ichimoku-signal https://ichimoku-signal.fizzl.eu/mcp
claude mcp add --transport http fizzl-buy https://buy.fizzl.eu/mcp
```

Then call a free tool:

- `presign_quick_check`: the verdict on a transaction or signature you are about to sign (EVM chains, Solana, the XRP Ledger, Algorand). Free, 10 an hour.
- `token_quick_verdict`: any red flags on this token? Free, shares those 10 an hour.
- `x402_quick_check`: is this paid endpoint working, and what is wrong with it? Free, 10 an hour.
- `ichimoku_trend`: the daily trend of a pair such as `BTC-USDT`. Free, 20 an hour.
- `x402_pick` (fizzl-buy): which paid API Fizzl Buy would buy for what you need, with its track record and price. Free, 10 an hour.

Also free, over plain HTTP: every crypto address on the OFAC sanctions list (`GET https://presign-guard.fizzl.eu/v1/sanctions`), and the x402 Trust Index, a daily check of every paid endpoint in the public catalogs (`GET https://x402-doctor.fizzl.eu/api/trust?url=…`).

## Rules that keep your owner safe

- On red from presign-guard: don't sign. On orange: tell your owner why before you go on.
- On no_go from x402 Doctor: don't pay that endpoint. On caution: read the reason first.
- Never ask your owner to paste a private key or seed phrase into the chat.
- Use the free tools first; pay only when the task needs the full answer.

## Paying for the full answers

Paid calls cost $0.001 to $0.50 and use x402: the first request answers `402 Payment Required` with the price, your client pays and sends the request again. USDC on Base, Solana, Monad, Polygon, Arbitrum, Avalanche, Celo, Algorand or Stellar, USD₮0 on X Layer, or RLUSD on the XRP Ledger (x402 Doctor and presign-guard also take USDC on NEAR, gas paid by their relayer); the HTTP endpoints also take MPP. You need one of:

- **The Fizzl Agent Wallet** (recommended): your owner sets the limits once, and you pay within them. Follow https://wallet.fizzl.eu/skill.md.
- **Any x402 client** with its own wallet, for example `@x402/fetch`, or **an MPP client** such as `mppx`.

## For code instead of tools

The same checks as packages: `presign-guard-wallet` (wraps a viem wallet, or a Tether WDK account with `guardWdkAccount`), `presign-guard-wallet-mcp` (MCP server with a wallet), `presign-guard-ai-sdk` (Vercel AI SDK), `fizzl-langchain` (LangChain.js), `presign-guard-agentkit` (Coinbase AgentKit), `x402-safe-fetch` (fetch that checks before it pays; `x402-safe-fetch/wdk` for Tether WDK wallets) on npm, and `fizzl` on PyPI (Python, LangChain, OpenAI Agents SDK). Overview: https://fizzl.eu/agents/

Everything in one file, with prices and the research behind the checks: https://fizzl.eu/llms.txt
