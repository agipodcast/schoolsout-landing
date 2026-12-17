# Redirect map

Launch day sends every old `schoolsout.agipodcast.ai` URL to the same path on `https://agipodcast.ai`. `www.agipodcast.ai` goes to the apex too. Path and query string stay intact.

The host redirect is in `functions/_middleware.js`. It only fires after those hostnames reach this deployment. The Cloudflare steps that make that true are in `LAUNCH.md`. This file is the map. Nothing here changes DNS.

## Host redirects

| From | To | Status |
|---|---|---|
| `https://schoolsout.agipodcast.ai/` | `https://agipodcast.ai/` | 301 |
| `https://schoolsout.agipodcast.ai/<path>` | `https://agipodcast.ai/<path>` | 301 |
| `https://www.agipodcast.ai/` | `https://agipodcast.ai/` | 301 |
| `https://www.agipodcast.ai/<path>` | `https://agipodcast.ai/<path>` | 301 |
| `https://www.schoolsout.agipodcast.ai/<path>` | `https://agipodcast.ai/<path>` | 301 |

Today the apex does the opposite: `agipodcast.ai/<path>` 301s to `schoolsout.agipodcast.ai/<path>`. That rule has to be removed on launch day or this map never runs. See `LAUNCH.md`.

## The 55 URLs

Each row is `https://schoolsout.agipodcast.ai` + path → `https://agipodcast.ai` + path.

1. `/` → `/`
2. `/episodes/`
3. `/episodes/you-cant-shape-what-you-wont-use`
4. `/episodes/from-tech-consumers-to-creators`
5. `/field-notes`
6. `/field-notes-issue-1`
7. `/field-notes-issue-2`
8. `/field-notes-issue-3`
9. `/field-notes-issue-4`
10. `/field-notes-issue-5`
11. `/field-notes-issue-6`
12. `/field-notes-issue-7`
13. `/field-notes-issue-8`
14. `/field-notes-issue-9`
15. `/field-notes/keep-the-hint-in-the-record/`
16. `/field-notes/try-it-again-with-one-thing-changed/`
17. `/field-notes/make-room-for-the-unanswered-question/`
18. `/field-notes/two-questions-one-document-set/`
19. `/field-notes/before-the-next-ai-training-day/`
20. `/field-notes/when-the-analogy-becomes-the-answer/`
21. `/field-notes/keep-the-original-question/`
22. `/field-notes/what-would-count-as-progress/`
23. `/newsletter/`
24. `/newsletter/editions/working-artifact-001`
25. `/newsletter/editions/edition-001`
26. `/newsletter/editions/edition-002`
27. `/newsletter/editions/edition-003`
28. `/newsletter/editions/edition-004`
29. `/newsletter/editions/edition-005`
30. `/newsletter/editions/edition-006`
31. `/newsletter/editions/edition-007`
32. `/newsletter/editions/edition-008`
33. `/newsletter/editions/edition-009`
34. `/newsletter/agree-on-the-outcome-then-delegate/`
35. `/newsletter/who-accepts-the-work/`
36. `/newsletter/surfing-the-gap/`
37. `/newsletter/start-where-the-work-already-lives/`
38. `/newsletter/who-keeps-the-answer-current/`
39. `/newsletter/give-the-agent-a-stopping-point/`
40. `/events`
41. `/events/behind-the-cape/`
42. `/events/behind-the-cape/event.ics`
43. `/event-registration-privacy`
44. `/network`
45. `/resources/`
46. `/resources/notebooklm-guide`
47. `/resources/notebooklm-guide.pdf`
48. `/work-samples/`
49. `/llms.txt`
50. `/sitemap.xml`
51. `/robots.txt`
52. `/data/episodes.json`
53. `/data/editions.json`
54. `/data/field-notes.json`
55. `https://www.agipodcast.ai/` → `https://agipodcast.ai/` (any path, same rule)

`/resources/notebooklm-guide.html` is the same guide as `/resources/notebooklm-guide`. It 301s to the extensionless URL on both hosts.

Two pages exist in the repo and were not in that list of 55. They still 301 with the host rule, and their slash style is in `_redirects`:

- `/newsletter/doomer-or-zoomer/`
- `/field-notes/vendor-meeting-simulator/`

They are not linked from the public indexes and they are not in the sitemap.

## Listening aliases

From `main`, both of these are temporary 302s to the homepage listen section:

- `/listen` → `/#listen`
- `/listen/` → `/#listen`

## One URL style

Canonical form:

- A directory ends with a slash: `/episodes/`, `/newsletter/`, `/resources/`, `/work-samples/`, `/cast/`, `/events/behind-the-cape/`, `/field-notes/<slug>/`, `/newsletter/<slug>/`. `/cast-of-characters` and `/cast-of-characters/` 301 to `/cast/`.
- A single document has no slash and no `.html`: `/field-notes`, `/events`, `/network`, `/field-notes-issue-1`, `/resources/notebooklm-guide`, `/newsletter/editions/edition-001`.

`_redirects` 301s the other form (`.html`, `index.html`, or the opposite slash) to that canonical path. The old numbered Field Notes and the old `/newsletter/editions/edition-NNN` pages are different articles from the newer slug essays. They are not two addresses for one piece, so both stay. New notes and editions use the slug directory. The numbered URLs stay canonical for the pieces that were published there.

## Check on launch day

```bash
curl -sI https://schoolsout.agipodcast.ai/episodes/ | head -n 20
curl -sI https://schoolsout.agipodcast.ai/field-notes | head -n 20
curl -sI https://www.agipodcast.ai/network | head -n 20
curl -sI https://agipodcast.ai/ | head -n 20
```

The first three should be `301` with `Location: https://agipodcast.ai/...` and the same path. The apex should be `200`.
