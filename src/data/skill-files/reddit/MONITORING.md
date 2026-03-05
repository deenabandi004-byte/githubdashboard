# Reddit Monitoring — MONITORING.md

## Overview
The Reddit monitoring system automatically scans target subreddits for threads where Offerloop can add value. It runs on a schedule from the Hostinger VPS and pushes results to both the Vercel dashboard and Telegram.

## Scanning Methods

### Method 1: Public JSON Endpoints (Current — No API Key Needed)
Reddit exposes JSON data by appending `.json` to any URL.

**Search endpoint:**
```
https://www.reddit.com/r/{subreddit}/search.json?q={query}&sort=new&t=day&limit=25
```

**Hot/new posts:**
```
https://www.reddit.com/r/{subreddit}/new.json?limit=25
https://www.reddit.com/r/{subreddit}/hot.json?limit=25
```

**Headers required:**
```
User-Agent: Offerloop/1.0 (marketing monitoring; contact@offerloop.ai)
```

**Rate limits:** ~30 requests per minute without auth. Add 2-second delay between requests.

### Method 2: Reddit API (When Approved)
Once API registration is approved, switch to authenticated endpoints for higher rate limits and better data.

## Scan Schedule

### Frequent Scans (Every 4 Hours)
Target the primary subreddits with keyword searches:
- r/cscareerquestions
- r/internships
- r/college
- r/jobs

**Keywords to search:**
```
networking, cold email, alumni, coffee chat, outreach,
reach out, connect with, find people at, internship networking,
how to network, networking tips, cold message, informational interview,
resume ATS, resume review, interview prep, career fair follow up
```

### Daily Scans (Once per Day, Morning)
Broader scan across all target subreddits. Check `/hot` and `/new` for each sub.

### Weekly Deep Scan (Monday Morning)
- Scan r/cscareerquestions top posts of the week
- Scan r/internships top posts of the week
- Look for trending topics and recurring questions
- Generate a "Weekly Reddit Intel" brief for the founders

## Scoring Algorithm

Each thread gets a relevance score (0-100):

```
Base score:
+30 if title contains primary keyword (networking, cold email, outreach, alumni)
+20 if title contains secondary keyword (internship, resume, interview, career)
+10 if in primary subreddit
+5  if in secondary subreddit

Engagement multipliers:
+15 if post has 10+ upvotes
+10 if post has 5-9 upvotes  
+10 if post has 10+ comments
+5  if post has 5-9 comments

Freshness:
+15 if posted < 2 hours ago
+10 if posted 2-6 hours ago
+5  if posted 6-12 hours ago
+0  if posted 12-24 hours ago
-20 if posted > 24 hours ago (likely too late)

Penalties:
-50 if already seen/replied to
-30 if thread is locked or removed
-20 if flair is "META" or "RANT" (not advice-seeking)
```

**Thresholds:**
- Score ≥ 60: HIGH priority — draft reply immediately, push to Telegram
- Score 40-59: MEDIUM priority — include in scan results, don't auto-draft
- Score < 40: LOW — log but don't surface

## Data Flow

```
VPS Cron Job (Python)
    ↓ scans Reddit JSON endpoints
    ↓ scores threads
    ↓ filters duplicates (checks Firestore)
    ↓
    ├──→ HIGH priority: Draft reply via Anthropic API → Push to Telegram + Dashboard
    ├──→ MEDIUM priority: Log to Firestore → Show in Dashboard scan results
    └──→ LOW priority: Log to Firestore only (for analytics)
```

## Firestore Collections

### `reddit_scans` (scan run metadata)
```json
{
  "scanId": "scan_20260304_0800",
  "timestamp": "2026-03-04T08:00:00Z",
  "subredditsScanned": ["cscareerquestions", "internships", "college", "jobs"],
  "threadsFound": 47,
  "threadsNew": 12,
  "highPriority": 3,
  "mediumPriority": 5,
  "errors": []
}
```

### `reddit_threads` (individual thread tracking)
```json
{
  "threadId": "t3_abc123",
  "subreddit": "cscareerquestions",
  "title": "How do I network with people at Goldman Sachs?",
  "url": "https://reddit.com/r/cscareerquestions/comments/abc123/...",
  "score": 75,
  "upvotes": 23,
  "commentCount": 15,
  "age_hours": 3,
  "relevanceScore": 75,
  "status": "drafted",
  "draftContent": "...",
  "foundAt": "2026-03-04T08:15:00Z",
  "approvedAt": null,
  "postedAt": null,
  "approvedBy": null
}
```

## Monitoring Output Format (to Telegram)

### Scan Summary (after each scheduled scan):
```
📡 [REDDIT SCAN] {timestamp}

Scanned {X} subreddits, found {Y} new threads.

🔥 HIGH PRIORITY ({count}):
1. r/{sub}: "{title}" — {score}↑, {comments} comments
   → Draft ready. Reply ✅ to see it.

⚡ MEDIUM ({count}):
1. r/{sub}: "{title}" — {score}↑, {age}h old

No action needed on {Z} low-relevance threads.
```

### Individual Alert (for score ≥ 70):
```
🚨 [REDDIT] High-Value Thread Detected!

r/{subreddit}: "{title}"
{upvotes}↑ | {comments} comments | {age}h old
{url}

💬 Draft reply:
---
{drafted comment}
---

Reply ✅ to approve posting
```

## Error Handling
- If Reddit returns 429 (rate limit): back off for 60 seconds, retry with exponential backoff
- If Reddit returns 403/404: log error, skip subreddit, continue scan
- If Firestore write fails: retry 3 times, then log to local file as backup
- If Telegram push fails: retry 2 times, then log to dashboard only
- All errors logged to Firestore `monitoring_errors` collection
