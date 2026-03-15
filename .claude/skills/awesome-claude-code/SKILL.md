---
name: awesome-claude-code
description: Reference guide and resource index for the Awesome Claude Code ecosystem. Use when looking for Claude Code tools, plugins, skills, hooks, slash-commands, workflows, CLAUDE.md examples, status lines, orchestrators, or any Claude Code enhancement. Also use when asked "is there a skill/tool for X?" or "what's the best way to do Y in Claude Code?"
---

# Awesome Claude Code — Resource Reference

> Curated list of skills, agents, plugins, hooks, and tools for Claude Code workflows.
> Source: github.com/thedotmack/awesome-claude-code

---

## Categories

### Agent Skills
| Resource | Description |
|----------|-------------|
| `superpowers` | Core SDLC competencies — planning, reviewing, testing, debugging |
| `marketingskills` | 32 marketing skills — SEO, CRO, copywriting, ads, email |
| `ui-ux-pro-max` | UI/UX intelligence — 50+ styles, 161 palettes, 10 stacks |
| `claude-mem` | Persistent cross-session memory (SQLite + vector search) |
| `humanizer` | Remove AI writing patterns, add voice and personality |
| Trail of Bits Security Skills | CodeQL, Semgrep, vulnerability detection, code auditing |
| Claude Scientific Skills | Research, science, engineering, analysis, finance, writing |
| Everything Claude Code | Core engineering domains, comprehensive coverage |
| Fullstack Dev Skills | 65 skills, 9 workflow commands, Jira/Confluence integration |

### Slash Commands (installed in `.claude/commands/`)
| Command | Purpose |
|---------|---------|
| `acc-commit` | Conventional commits with emoji |
| `acc-create-pr` | Create branch, commit, submit PR |
| `acc-pr-review` | Review a PR by link/number |
| `acc-create-prd` | Product Requirements Document |
| `acc-create-jtbd` | Jobs to be Done document |
| `acc-create-hook` | Analyze project and create hooks |
| `acc-create-worktrees` | Git worktrees for all open PRs |
| `acc-fix-github-issue` | Analyze and fix a GitHub issue |
| `acc-context-prime` | Load project context (README + git files) |
| `acc-update-docs` | Update implementation documentation |
| `acc-add-to-changelog` | Add entry to CHANGELOG.md |
| `acc-release` | Update changelog and bump version |
| `acc-todo` | Manage project todos in todos.md |
| `acc-clean` | Fix black, isort, flake8, mypy issues |
| `acc-act` | RED-GREEN-REFACTOR TDD cycle |
| `acc-optimize` | Analyze performance, suggest 3 optimizations |
| `acc-initref` | Build implementation reference in /ref directory |
| `acc-load-llms-txt` | Load llms.txt context from a URL |
| `acc-testing_plan_integration` | Create integration testing plan |
| `acc-husky` | Verify repo state, fix issues |
| `acc-update-branch-name` | Rename current branch |
| `acc-create-prp` | Create a PRP (prompt recipe pattern) |

### Workflows & Knowledge Guides
| Resource | Description |
|----------|-------------|
| AB Method | Spec-driven workflow, incremental missions, sub agents |
| Agentic Workflow Patterns | Orchestration, parallel tools, master-clone, wizard workflows |
| Claude Code PM | Project management with agents and slash-commands |
| Claude CodePro | Spec-driven, TDD, cross-session memory, semantic search |
| Design Review Workflow | Design principles, review agent, slash command |

### Tooling
| Tool | Description |
|------|-------------|
| claude-tmux | Manage Claude Code sessions in tmux |
| claude-esp | Stream hidden Claude output to separate terminal |
| sudocode | Lightweight agent orchestration in your repo |
| Dippy | Auto-approve safe bash commands via AST parsing |
| parry | Prompt injection scanner for Claude Code hooks |

### Hooks
- Auto-approve safe commands
- Prompt injection scanning
- Session lifecycle management
- Git workflow automation

### Status Lines
- Various status line plugins for monitoring Claude Code

### Alternative Clients
- opencode, Gemini CLI, Cursor integrations

---

## Finding More Resources

Full list: https://github.com/thedotmack/awesome-claude-code

Key sub-categories:
- **CLAUDE.md files** — language-specific, domain-specific, project scaffolding examples
- **Official Documentation** — Anthropic docs mirror, system prompts reference
- **IDE Integrations** — VS Code, JetBrains, Cursor
- **Usage Monitors** — track token usage, costs
- **Orchestrators** — multi-agent coordination tools
- **Config Managers** — manage Claude Code settings across projects
