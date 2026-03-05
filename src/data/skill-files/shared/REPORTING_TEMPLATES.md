# Reporting Templates — Standard Formats for All Agents

## Daily Alert Format (Telegram)
Used when monitoring surfaces an opportunity or issue.

```
🔔 [{AGENT_NAME}] {ALERT_TYPE}

{One-line summary of what was found}

📊 Details:
- {Key detail 1}
- {Key detail 2}
- {Link or reference}

✅ Recommended action: {What to do}
⏰ Priority: {HIGH / MEDIUM / LOW}
```

## Draft Content Format (Telegram)
Used when an agent has drafted content for founder approval.

```
✏️ [{AGENT_NAME}] Draft Ready

📌 Platform: {Reddit / Quora / LinkedIn / etc.}
📌 Type: {Comment / Post / Answer / Email}
📌 Target: {Thread URL or topic}

---
{THE ACTUAL DRAFT CONTENT}
---

Reply ✅ to approve | ✏️ to edit | ❌ to skip
```

## Weekly Report Format
Each agent produces this weekly. Sent to dashboard + Telegram summary.

```
📊 [{AGENT_NAME}] Weekly Report — Week of {DATE}

## Summary
{2-3 sentences on what happened this week}

## Key Metrics
| Metric | This Week | Last Week | Change |
|--------|-----------|-----------|--------|
| {metric_1} | {value} | {value} | {+/-}% |
| {metric_2} | {value} | {value} | {+/-}% |

## Content Published
- {Item 1 with link}
- {Item 2 with link}

## Top Performing
- {Best piece of content and why}

## Opportunities Identified
- {Opportunity 1}
- {Opportunity 2}

## Blockers
- {Any issues or things needed from founders}

## Next Week Plan
- {Priority 1}
- {Priority 2}
```

## Monthly Report Format
Aggregated across all agents. Produced by Analytics agent.

```
📊 OFFERLOOP MONTHLY REPORT — {MONTH YEAR}

## Executive Summary
{3-4 sentences covering overall performance}

## Funnel Performance
| Stage | Count | vs Last Month | Conversion Rate |
|-------|-------|---------------|-----------------|
| Impressions | {X} | {+/-}% | — |
| Clicks | {X} | {+/-}% | {X}% |
| Signups | {X} | {+/-}% | {X}% |
| Activations | {X} | {+/-}% | {X}% |
| Upgrades | {X} | {+/-}% | {X}% |

## Channel Breakdown
{Table showing each active channel's contribution}

## Budget & Spend
| Item | Budgeted | Actual | Variance |
|------|----------|--------|----------|
| {item} | ${X} | ${X} | {+/-}${X} |

## Strategic Recommendations
1. {Recommendation with supporting data}
2. {Recommendation with supporting data}

## Next Month Priorities
1. {Priority 1}
2. {Priority 2}
3. {Priority 3}
```

## Content Calendar Entry Format
Used by channel agents when planning content.

```
{
  "date": "YYYY-MM-DD",
  "platform": "reddit|quora|linkedin|instagram|tiktok|x|email|blog",
  "type": "comment|post|answer|carousel|reel|thread|email|article",
  "topic": "Brief topic description",
  "target": "Specific thread/question URL or audience segment",
  "status": "planned|drafted|approved|published|skipped",
  "draft": "The actual content",
  "performance": {
    "impressions": null,
    "engagement": null,
    "clicks": null
  },
  "notes": "Any additional context"
}
```
