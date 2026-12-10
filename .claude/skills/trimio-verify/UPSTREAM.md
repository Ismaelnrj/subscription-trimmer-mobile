# Where parts of this skill come from

| File | Source | Commit | Licence |
|---|---|---|---|
| `upstream/blast-radius.md` | cursor/plugins, `pstack/skills/blast-radius/SKILL.md` | `86f7cde` | MIT, Copyright (c) 2026 Lauren Tan, `upstream/LICENSE-pstack` |
| `upstream/no-prose.md` | cursor/plugins, `pstack/skills/no-prose/SKILL.md` | `86f7cde` | same |

Kept verbatim for reference, read 2026-12-09 at the owner's ask to "install
those repos and improve trimio with them" (garrytan/gstack, cursor/plugins
pstack, mattpocock/skills, Karpathy). Not installed as skills: 178 skills
across the three would compete for the context every session needs, and most
repeat what Trimio already has. What was taken, and rewritten for Trimio:

- blast radius: the section "Before a merge: the blast radius" in `SKILL.md`,
  the certainty ladder and "the one fact it is safe because of", with Trimio's
  own places where a search stops.
- no-prose: applied once to CLAUDE.md's "Do not undo". Three rules there had
  no test at all and are now `__tests__/do-not-undo-guards.test.js`, each
  watched failing on a broken copy before the prose was deleted. The blinded
  ablation step was not run: it needs several fresh agent runs per condition.
