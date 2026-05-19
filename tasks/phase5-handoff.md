# Trilok CRM Decomposition — Phase 5 Handoff

## Project Context
**Trilok Infratech CRM** — React precast concrete CRM at `C:\Users\omshi\Desktop\files CRM\`.
Multi-phase decomposition of monolith `trilok-infratech-crm.jsx` (originally 7,662 → 5,426 → **2,961 lines**) into modular components under `src/components/`.

## Current State
- **Monolith**: `trilok-infratech-crm.jsx` — 2,961 lines
- **Build**: green (`npm run build`)
- **Tests**: 87/87 pass (`npm run test:run`)
- **Backup**: pre-Phase-4 monolith at `/tmp/monolith-backup.jsx`

---

## Completed Work

### Phase 4 ✅ COMPLETE
Wired in 15 already-extracted files, deleted ~2,465 lines from monolith.

**Pages extracted & wired:**
- `src/components/pages/LeadsPage.jsx`
- `src/components/pages/OrganizationsPage.jsx`
- `src/components/pages/QuotationsPage.jsx`
- `src/components/pages/SalesOrdersPage.jsx`
- `src/components/pages/CalendarPage.jsx`
- `src/components/pages/DispatchTrackingPage.jsx`

**Shared widgets extracted & wired:**
- `src/components/shared/CommentsPanel.jsx`
- `src/components/shared/TagsWidget.jsx`
- `src/components/shared/SavedViewsBar.jsx`
- `src/components/shared/CSVImportModal.jsx`
- `src/components/shared/RecordNav.jsx`
- `src/components/shared/BulkBar.jsx`
- `src/components/shared/FollowButton.jsx`
- `src/components/shared/DuplicateMergeModal.jsx`
- `src/components/shared/MapButton.jsx`

Added 7 imports to monolith, deleted 8 inline blocks bottom-up via sed. Removed orphaned `getNextQNumber` helper.

### Bug Fix ✅
**QuotationsPage edit modal crash**: `PRODUCT_LIST.map is not a function`. `getProductList()` was returning `PRODUCTS` (object) instead of an array. **Fix**: switched import in `src/components/pages/QuotationsPage.jsx` to `DEFAULT_PRODUCT_LIST` (the flat array). Verified via preview_eval — modal opens correctly.

### Phase 5 (PARTIAL) 🟡
Launched 6 parallel background subagents to **create extracted files only** (no monolith edits). 5 of 6 succeeded:

| Component | File Created | Status |
|---|---|---|
| LoginPage | `src/components/pages/LoginPage.jsx` (92 lines) | ✅ Created |
| ElevenLabsPage | `src/components/pages/ElevenLabsPage.jsx` | ✅ Created |
| MetaLeadsPage | `src/components/pages/MetaLeadsPage.jsx` | ✅ Created |
| IndiaMartPanel | `src/components/shared/IndiaMartPanel.jsx` (incl. helpers `INDIAMART_IM`, `simulateIndiaMartFetch`, `mapIndiaMartToCRM`) | ✅ Created |
| AIAgentsPage | `src/components/pages/AIAgentsPage.jsx` (exports `AIAgents` as default) | ✅ Created |
| **IndiaMartPage** | `src/components/pages/IndiaMartPage.jsx` | ❌ **rate-limit failed** |

**IMPORTANT**: All 5 created files exist on disk but are **NOT yet imported into the monolith**. The inline definitions still exist in `trilok-infratech-crm.jsx`. The monolith is currently still functional because the inline versions are still being used.

---

## Where I Left Off
The 6th agent (IndiaMart page extraction) failed with: *"You've hit your limit · resets 5:30pm (Asia/Calcutta)"*. Need to retry that one extraction, then wire all 6 into the monolith.

---

## What Needs To Be Done

### Step 1: Extract the missing IndiaMart page
**Source**: lines 1189-~1641 in monolith (`const IndiaMart = ({ leads, setLeads }) => { ... };`)
**Target**: `C:\Users\omshi\Desktop\files CRM\src\components\pages\IndiaMartPage.jsx`
**Export**: `export default IndiaMart;`

Verify exact end line by reading monolith around line 1640. Component ends with `};` right before the `// ── LOGIN PAGE` comment header at line 1643.

**Suggested imports**:
```js
import { useState, useEffect, useMemo } from "react";
// lucide-react icons as needed
import { T, S } from "../../theme.js";
import { Card, Input, Select, Btn } from "../shared/UIComponents.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS, MODAL_Z_INDEX } from "../../constants.js";
import { fmtINR } from "../../utils/format.js";
import { fmt, exportCSV, addAuditEntry } from "../../utils/helpers.js";
import { getLeadProducts, getPrimaryProduct } from "../../utils/lead-helpers.js";
import { Badge, StageDot, SourceBadge, SpAvatar } from "../shared/Badges.jsx";
```

### Step 2: Wire imports into monolith
Add to `trilok-infratech-crm.jsx` after the existing page imports (after line 88 area, near `import ReportBuilderPage`):

```js
import LoginPage from "./src/components/pages/LoginPage.jsx";
import ElevenLabsPage from "./src/components/pages/ElevenLabsPage.jsx";
import MetaLeadsPage from "./src/components/pages/MetaLeadsPage.jsx";
import AIAgents from "./src/components/pages/AIAgentsPage.jsx";
import IndiaMart from "./src/components/pages/IndiaMartPage.jsx";
```

**Note**: `IndiaMartPanel` is only used internally by `AIAgents` — no monolith import needed since `AIAgentsPage.jsx` already imports it from `../shared/IndiaMartPanel.jsx`.

### Step 3: Delete inline blocks from monolith (BOTTOM-UP to preserve line numbers)
Use `sed -i 'START,ENDd' trilok-infratech-crm.jsx` for each:

| Order | Component | Line Range | Notes |
|---|---|---|---|
| 1 | LoginPage | 1646-1734 | Find exact end via Read |
| 2 | IndiaMart | 1189-~1641 | Verify exact end |
| 3 | AIAgents | 1026-1187 | Including the `];` data array end |
| 4 | IndiaMartPanel + helpers | 680-1023 | Includes INDIAMART_IM, simulateIndiaMartFetch, mapIndiaMartToCRM |
| 5 | MetaLeadsPage | 436-~677 | Verify exact end |
| 6 | ElevenLabsPage + header | 234-431 | |

**Reference key locations** (from current monolith):
- `const ElevenLabsPage` at line 235
- `const MetaLeadsPage` at line 436
- `const IndiaMartPanel` at line 775
- `const AIAgents` at line 1026
- `const IndiaMart` at line 1189
- `const LoginPage` at line 1646
- Usage sites that DON'T need to change (default exports keep same names):
  - Line 2304: `<AIAgents setLeads=... />`
  - Line 2305: `<ElevenLabsPage leads=... />`
  - Line 2306: `<IndiaMart leads=... />`
  - Line 2307: `<MetaLeadsPage leads=... />`
  - Line 2950: `<LoginPage onLogin={login} />`

### Step 4: Verify
```bash
npm run build       # should be green
npm run test:run    # should remain 87/87
```

If preview server is running, also test in browser via `preview_eval` — check no error boundary, navigate to Settings → AI tabs.

---

## Phase 5 NOT YET STARTED (Settings Cluster)
Still inline in monolith, **not extracted yet** — separate sub-task after wiring above:

| Component | Current Line | Notes |
|---|---|---|
| `EmailSettingsTab` | 1737 | sub-tab |
| `SettingsPage` | 1895 | parent — uses all sub-tabs |
| `ModuleNumberingSettings` | 2322 | sub-tab |
| `DependentProductPicker` | 2362 | helper component |
| `LoginHistoryTab` | 2386 | sub-tab |
| `RecurringInvoicesTab` | 2427 | sub-tab |

Extract as a cluster since `SettingsPage` references all the sub-tabs. Target: `src/components/pages/SettingsPage.jsx` + `src/components/settings/*.jsx` for sub-tabs.

---

## Phase 6+ (Future)
- Extract `AppMain` (line 2498) and `App` (line 2865) — final cleanup
- **Goal**: monolith < 500 lines

---

## Project Conventions
- Imports use `.js`/`.jsx` extensions explicitly
- Components in `src/components/pages/` and `src/components/shared/`
- Utils in `src/utils/`, contexts in `src/contexts/`, constants in `src/constants.js`
- Default exports for page components
- Use `getSalesTeam()` function (not `SALES_TEAM` module-level variable)
- Reference existing extracted files like `src/components/pages/LeadsPage.jsx` or `Dashboard.jsx` for import patterns

## Workflow Notes from CLAUDE.md
- This project has a **code-review-graph MCP** — prefer `semantic_search_nodes`, `query_graph`, `get_impact_radius`, `detect_changes` over Grep/Glob/Read
- Plan mode for non-trivial tasks (3+ steps)
- Always verify build + tests before marking complete
- Update `tasks/lessons.md` after corrections
