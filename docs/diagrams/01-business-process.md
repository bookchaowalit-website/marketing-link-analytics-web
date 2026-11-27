# 01 — Business process (As-Is / To-Be)

link-analytics คือหน้ารายงานคลิกแบบอ่านอย่างเดียวที่ใช้ตัวเลขตัวอย่างที่เขียนไว้ในโค้ด (สามลิงก์, หน้าต่าง 24h/7d/30d) ผู้ใช้คือผู้เยี่ยมชม portfolio ไม่มีการวัดคลิกจริง ไม่มีฐานข้อมูลและไม่มี storage (มีแค่ route `/api/mcp` ที่คืนตัวเลขตัวอย่างชุดเดียวกัน)

Last reviewed: 2026-11-28 · commit `fe61791`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart LR
  V["Visitor opens the site"] --> WIN["pick window 24h, 7d or 30d"]
  WIN --> REP["lib/report.ts builds report from hard-coded sample numbers"]
  REP --> TILES["stat tiles and chart of 12 (24h), 7 (7d, default) or 10 (30d) bars"]
  REP --> ROWS["link rows split by largest remainder, sum equals total"]
  ROWS --> SEL["select a link: show its destination"]
  TILES --> TBL["Show table: text version of chart"]
  REP --> CSV["Download CSV, built in the browser"]
  AG["Caller POST /api/mcp"] --> MCP["JSON-RPC: get_app_info, get_report, get_report_csv, same sample data"]
  MCP -->|"unknown range, tool or method"| ERR["JSON-RPC error"]
  ERRS["Browser or server error"] --> SEN["Sentry, errors only, only when NEXT_PUBLIC_SENTRY_DSN is set"]
  DEV["Push to main"] --> CI["CI: shared ci-node + security workflows"]
  DEV --> VG["Vercel Git deploy on push to main"] --> LIVE["Live site"]
```

Sources: `components/link-report.tsx`, `lib/report.ts`, `lib/mcp.ts`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `.github/workflows/ci.yml`, `README.md`, `PRODUCT.md`

ข้อเท็จจริงจากโค้ด/เอกสาร: ตัวเลขทุกตัวเป็นข้อมูลตัวอย่าง (MCP ระบุ `sample: true` ตาม `PRODUCT.md`); ไม่มี redirect endpoint และไม่เก็บอะไรลง storage

## To-Be (docs/UPGRADE-PLAN.md §Backlog)

```mermaid
flowchart LR
  V["Visitor opens the site"] --> IMP["Optional import of a real click CSV, client-side"]
  IMP --> WIN["pick window 24h, 7d or 30d"]
  WIN --> REP["lib/report.ts builds report from imported or sample numbers"]
  REP --> TILES["stat tiles and chart of 12 (24h), 7 (7d, default) or 10 (30d) bars"]
  REP --> ROWS["link rows"]
  REP --> CSV["Download CSV"]
```

Sources: `docs/UPGRADE-PLAN.md`

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | ใช้ตัวเลขตัวอย่างที่เขียนในโค้ดเสมอ → นำเข้า CSV คลิกจริงฝั่ง client แทนข้อมูลตัวอย่างได้ (P1 optional) | todo | claude | `docs/UPGRADE-PLAN.md` §Backlog |
| G2 | แอปที่เกี่ยวกับลิงก์สั้น (link-analytics และ redirect-manager) แยก repo → owner ตัดสินว่ารวมเป็นแอป short-links เดียวหรือไม่ | decide | owner | `PRODUCT.md` §Consolidation note |
| G3 | ไม่มี Playwright smoke test (window switch, CSV download) → เพิ่มเมื่อมี runner (P2) | todo | claude | `docs/UPGRADE-PLAN.md` §Backlog |

## Open questions

- `PRODUCT.md` §Consolidation note ยังพูดถึง `marketing-url-shortener-web` ว่าเป็นแอปที่สาม แต่ `marketing-redirect-manager-web/PRODUCT.md` ระบุว่ารับ url-shortener ไปแล้ว (2026-10-23) จึงควรแก้ข้อความนั้น
- Vercel Git deploy ต่อแล้วตาม `PRODUCT.md` (2026-11-16) ไม่ได้ตรวจสดกับ Vercel [ต้องยืนยัน]
