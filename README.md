# ShopMate — Rule-Based Amazon Shopping Assistant

A full-stack, rule-based e-commerce chatbot web application inspired by the Amazon shopping experience. Built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + Fuse.js** on the backend — **zero LLMs, zero external AI APIs, zero API keys**.

## Setup & Running Locally

```bash
# 1. Install dependencies
npm install
npm --prefix backend install
npm --prefix frontend install

# 2. Run both backend (port 5000) and frontend (port 5173)
npm run dev
```

## Running Tests & Accuracy Report

```bash
# Validate products.json dataset
npm run validate:data

# Run Vitest + Supertest suite
npm test

# Run 80+ message intent accuracy report
npm run accuracy
```

## Customizing the Chatbot

- **Add Products**: Edit `backend/data/products.json` and run `npm run validate:data` to verify required fields, size charts, and variants.
- **Add Intents**: Edit `backend/config/intentPatterns.js` to add keyword weights and regex patterns.
- **Add Synonyms / Typos**: Edit `backend/config/synonyms.js` and `backend/config/typoMap.js`.

## 20 Example Questions to Try

1. `Show me cotton kurtis`
2. `What colours are available?`
3. `Is red available in medium?`
4. `Add it to cart`
5. `Show my cart`
6. `Find a phone under 15000`
7. `Phones with 8GB RAM`
8. `Show black shirts`
9. `Shoes in size 9`
10. `Prime electronics`
11. `Products from Samsung`
12. `Below ₹1000`
13. `Show size chart`
14. `I'm 38 inch chest, which size should I buy?`
15. `I'm 39 inch chest`
16. `Is it machine washable?`
17. `What is the warranty?`
18. `What is the return policy?`
19. `Compare these`
20. `wat colurs avilable`
