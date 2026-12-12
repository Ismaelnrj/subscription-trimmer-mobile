# Where grilling and grill-me come from

mattpocock/skills, commit `1fffdf0c54d934d4cde43044cdf7477ec5284dfd`
(2026-12-09), MIT; `LICENSE` beside this file travels with the text. Files:
`skills/productivity/grilling/SKILL.md` and
`skills/productivity/grill-me/SKILL.md` (the second is a one line alias the
owner types as `/grill-me`; it cannot fire on its own). Read in full on
2026-12-12: plain instructions, no scripts, no network, nothing installed.

ONE LOCAL CHANGE: upstream sends a sub-agent with a fresh context to look up
each fact. Here the facts are looked up directly (grep, `docs/history.md`, a
search), because this repo's context is CLAUDE.md plus the history, a fresh
agent starts without either, and the cost per spawn is high.

WHY IT FITS TRIMIO: the decisions that stall are the owner's (the age policy,
the iPhone order, the SDK upgrade). Grilling asks the whole ready set of
questions at once, each with a recommended answer worded so "yes" accepts it,
and keeps the facts on Claude's side. That matches how the owner answers and
the standing rule that Claude never asks what it can look up.
