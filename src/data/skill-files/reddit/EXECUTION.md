# Reddit Execution — EXECUTION.md

## Posting Pipeline

### Current State (No API Access)
Until Reddit API registration is approved, all posting is MANUAL:
1. Agent drafts comment
2. Draft sent to Telegram for approval
3. Founder copies approved text
4. Founder manually pastes into Reddit and posts from u/Complete_Abroad_4810
5. Founder confirms post by replying "posted" in Telegram
6. Agent logs the post in Firestore

### Future State (With API Access)
Once Reddit API is approved:
1. Agent drafts comment
2. Draft sent to Telegram for approval
3. Founder approves with ✅
4. System automatically posts via Reddit API
5. Confirmation sent back to Telegram with permalink
6. Comment tracked for upvotes over 24/48/72 hours

## Approval Flow (Telegram)

### Incoming Draft Message:
```
✏️ [REDDIT] Draft Ready for Approval

📌 Sub: r/{subreddit}
📌 Thread: "{title}" ({upvotes}↑)
📌 URL: {url}
📌 Age: {hours}h | Phase: {1/2/3}

---
{DRAFT COMMENT TEXT}
---

Estimated word count: {X}
Contains product mention: {Yes/No}

Reply:
✅ — Approve (copy & paste to Reddit)
✏️ — Edit request (reply with changes)
❌ — Skip this thread
🔄 — Regenerate draft
```

### After Approval:
```
✅ Approved! Copy this and post on Reddit:

---
{COMMENT TEXT}
---

Thread: {url}
After posting, reply "posted" to confirm.
```

### After Posting Confirmed:
```
📝 Logged! Comment posted to r/{subreddit}.
Will check engagement in 24h.
```

## Post-Publishing Tracking

After a comment is posted, track:
- **1 hour:** Upvote count (early signal)
- **24 hours:** Upvote count + any replies
- **72 hours:** Final upvote count, thread position

Store in Firestore `reddit_posts` collection:
```json
{
  "postId": "comment_xyz",
  "threadId": "t3_abc123",
  "subreddit": "cscareerquestions",
  "commentText": "...",
  "postedAt": "2026-03-04T10:30:00Z",
  "postedBy": "sid",
  "containsProductMention": false,
  "phase": 1,
  "tracking": {
    "1h": { "upvotes": 3, "checkedAt": "..." },
    "24h": { "upvotes": 12, "replies": 2, "checkedAt": "..." },
    "72h": { "upvotes": 18, "replies": 3, "checkedAt": "..." }
  },
  "utmClicks": null
}
```

## Engagement Follow-up

When our posted comments get replies:
1. Alert founders via Telegram: "Someone replied to your comment in r/{sub}"
2. Draft a follow-up reply if appropriate
3. Send follow-up for approval
4. Never engage in arguments or heated discussions — always take the high road

## Safety Rules
- NEVER post anything that could be traced back to Offerloop as astroturfing
- NEVER use multiple Reddit accounts
- NEVER upvote our own comments from other accounts
- NEVER post the same comment in multiple threads
- NEVER post more than 15 comments in a single day (Reddit flags this)
- ALWAYS wait at least 5 minutes between comments (natural posting pattern)
- If a comment gets heavily downvoted (-5 or worse), DELETE it and analyze why
- If a moderator removes a comment, do NOT repost — flag for founder review

## Reddit API Integration (For When Approved)

### Authentication
```python
import requests

# OAuth2 token
auth = requests.auth.HTTPBasicAuth(CLIENT_ID, CLIENT_SECRET)
data = {"grant_type": "password", "username": USERNAME, "password": PASSWORD}
headers = {"User-Agent": "Offerloop/1.0"}
token_response = requests.post("https://www.reddit.com/api/v1/access_token",
                                auth=auth, data=data, headers=headers)
token = token_response.json()["access_token"]
```

### Post Comment
```python
headers = {
    "Authorization": f"bearer {token}",
    "User-Agent": "Offerloop/1.0"
}
data = {
    "thing_id": "t3_abc123",  # Thread fullname
    "text": comment_text
}
response = requests.post("https://oauth.reddit.com/api/comment",
                          headers=headers, data=data)
```

### Check Comment Score
```python
response = requests.get(f"https://oauth.reddit.com/api/info?id=t1_{comment_id}",
                         headers=headers)
score = response.json()["data"]["children"][0]["data"]["score"]
```
