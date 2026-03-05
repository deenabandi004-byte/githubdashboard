# Funnel Definitions & Metrics Standards

## The Offerloop Funnel

```
AWARENESS → INTEREST → SIGNUP → ACTIVATION → RETENTION → UPGRADE → REFERRAL
```

### Stage Definitions

**1. Awareness (Top of Funnel)**
- **Metric:** Impressions — content views, ad impressions, mentions seen
- **Channels:** Reddit, Quora, SEO/blog, TikTok, Instagram, LinkedIn, X
- **Goal:** Get Offerloop's name in front of college students who are recruiting

**2. Interest (Top of Funnel)**
- **Metric:** Clicks — link clicks to offerloop.ai from any source
- **Channels:** Same as awareness, but measuring click-through
- **Goal:** Drive traffic to the site. Track via UTM parameters

**3. Signup (Mid Funnel)**
- **Metric:** New account creation (Firebase Auth event)
- **Source tracking:** UTM params → stored on user profile at signup
- **Goal:** Convert visitors to free accounts

**4. Activation (Mid Funnel)**
- **Metric:** First meaningful action within 7 days of signup
- **Activation events (any one counts):**
  - Completed profile (school, target industry, resume uploaded)
  - First contact search
  - First email draft generated
  - First coffee chat prep downloaded
- **Goal:** Get users to experience core value quickly

**5. Retention (Mid Funnel)**
- **Metric:** Return visit within 14 days of activation
- **Secondary:** Weekly active users (WAU) — at least 1 search or draft per week
- **Goal:** Build habit loop

**6. Upgrade (Bottom of Funnel)**
- **Metric:** Free → Pro or Pro → Elite conversion
- **Trigger points:** Hit free tier limits, see premium feature gates, email nurture sequence
- **Goal:** Convert free users to paying subscribers

**7. Referral (Bottom of Funnel)**
- **Metric:** Users who invite others (referral link, word of mouth)
- **Goal:** Organic growth loop

## Channel-Specific Funnel Mapping

| Channel | Primary Funnel Stage | Key Metric |
|---------|---------------------|------------|
| Reddit | Awareness → Interest | Impressions, comment upvotes, link clicks |
| Quora | Awareness → Interest | Answer views, link clicks |
| SEO/Blog | Interest → Signup | Organic traffic, time on page, signup rate |
| Email Nurture | Activation → Upgrade | Open rate, click rate, conversion rate |
| Instagram | Awareness | Reach, saves, profile visits |
| LinkedIn | Awareness → Interest | Post impressions, link clicks |
| TikTok | Awareness | Views, shares, profile visits |
| X/Twitter | Awareness → Interest | Impressions, link clicks, retweets |
| Analytics | All stages | Dashboard reporting |

## Reporting Cadence

- **Daily:** Check Reddit/Quora monitoring alerts, review any drafted content
- **Weekly:** Channel performance summary, content published vs planned, engagement metrics
- **Monthly:** Full funnel report, channel comparison, strategy adjustments, budget review

## Attribution Rules
- **First touch:** Credit the first channel that brought the user (via UTM)
- **Last touch:** Credit the channel that drove the signup (via UTM at signup)
- **For now:** Use last-touch attribution until we have enough data for multi-touch
