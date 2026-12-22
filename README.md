# AI Stock Predictor

An AI chatbot that answers stock questions in simple language using live market data.

**Live demo:** https://stock-chatbot.purvagundu2003-254.workers.dev/

## Features
- US and Indian stocks, metals, crypto and indices
- Predictions in 7 parts: price, direction, target range, reasoning, risks, confidence and disclaimer
- Price charts and recent news with sentiment
- Prices in INR, with a USD toggle
- Password-protected debug dashboard with health checks and recent request logs

## Tech Stack
- Cloudflare Workers and KV
- Groq LLM (gpt-oss-120b, fallback gpt-oss-20b) with tool calling
- Twelve Data, Finnhub, Yahoo Finance and Marketaux (Alpha Vantage for test news)
- TradingView chart widget, HTML, CSS and JavaScript

## Setup
1. Create a Cloudflare Worker and paste in `worker.js`.
2. Add these secrets: `GROQ_KEY`, `TWELVE_DATA_KEY`, `FINNHUB_KEY`, `MARKETAUX_KEY`, `DEBUG_KEY`.
3. Add a KV namespace binding named `LOGS`.
4. Deploy.

## Disclaimer
AI-generated answers may be inaccurate and are not financial advice.
