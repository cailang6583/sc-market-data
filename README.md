# sc-market-data

星际公民（Star Citizen）**UEX 行情数据包**，给国内玩家用的镜像源。

- 每 20 分钟由 GitHub Actions 拉一次 UEX 公开接口（terminals / commodities_prices_all / commodities）
- 写进 `data/market.json`，发到 npm 包 **`cortico-sc-market-data`**
- 国内通过 **npmmirror** 读到：`https://registry.npmmirror.com/cortico-sc-market-data/latest`

## 给谁用

`sc-assistant-lite`（星际助手轻量版）的「刷新行情」：先读这个包，读不到再直连 UEX。

## 数据

`data/market.json`（结构跟 sc-assistant-lite 的 `cache/uex-terminals.json` 一样）：

```json
{
  "at": "2026-12-25T12:28:19.945Z",
  "terminals": [ ... ],
  "prices": [ ... ],
  "commodities": [ ... ]
}
```

- `at` 是拉取时刻（UTC）。
- 数据来自 UEX 社区（玩家上报），**有延迟，不是秒级实价**。

## 本地跑

```bash
node fetch.mjs   # 需要能连上 api.uexcorp.space
```

MIT。非官方粉丝工具，与 Cloud Imperium Games 无隶属关系。
