#!/usr/bin/env node
/**
 * 拉一次 UEX 行情，写进 data/market.json。
 * 由 GitHub Actions 每 20 分钟跑一次（.github/workflows/update.yml），
 * 也可以本地 `node fetch.mjs` 手动跑。
 *
 * 数据源：UEX 2.0 公开接口（免费、无 key）
 *   https://api.uexcorp.space/2.0/terminals
 *   https://api.uexcorp.space/2.0/commodities_prices_all
 *   https://api.uexcorp.space/2.0/commodities
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'data', 'market.json');
const UA = 'sc-market-data (+https://github.com/cailang6583/sc-market-data)';

async function getJson(url, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, {
        signal: AbortSignal.timeout(60_000),
        headers: { 'User-Agent': UA, Accept: 'application/json' },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return await r.json();
    } catch (e) {
      last = e;
      await new Promise((res) => setTimeout(res, 2000));
    }
  }
  throw last;
}

// 三个端点串行，并发会超时（sc-assistant 的老经验）
const terms = await getJson('https://api.uexcorp.space/2.0/terminals');
const prices = await getJson('https://api.uexcorp.space/2.0/commodities_prices_all');
const comms = await getJson('https://api.uexcorp.space/2.0/commodities');

const cache = {
  at: new Date().toISOString(),
  terminals: Array.isArray(terms.data) ? terms.data : [],
  prices: Array.isArray(prices.data) ? prices.data : [],
  commodities: Array.isArray(comms.data) ? comms.data : [],
};

if (!cache.terminals.length || !cache.prices.length) {
  throw new Error('UEX 返回空数据，这次不写文件');
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(cache), 'utf8');
console.log(
  `market.json: ${cache.terminals.length} terminals, ${cache.prices.length} prices, ${cache.commodities.length} commodities @ ${cache.at}`
);
