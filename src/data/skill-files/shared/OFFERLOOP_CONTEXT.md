# Offerloop Context — Product & Company State

## Product Overview
Offerloop (offerloop.ai) is a web application that helps college students network more effectively. The core loop is: **Search → Outreach → Prepare → Interview → Land the role.**

## Core Features

### Contact Search
- Students search by company, role, school, location, industry
- Powered by People Data Labs (PDL) API — 1.5B+ professional profiles
- Returns verified email addresses, LinkedIn profiles, current role, education
- Post-search filtering: alumni only, seniority level, location radius

### Email Drafting
- AI generates personalized cold emails based on the contact's profile
- Pulls from user's resume + the contact's background to find commonalities
- Multiple tone options: casual, professional, enthusiastic
- Gmail integration: creates drafts directly in user's Gmail via OAuth

### Coffee Chat Prep
- Generates a PDF study guide for a specific company/contact
- Includes: company overview, recent news, suggested questions, talking points, things to avoid
- Tailored to the contact's role and seniority

### Interview Prep
- Scrapes Reddit, Glassdoor, forums for real interview questions at a specific company
- Condenses into a structured PDF: interview format, common questions, culture insights, tips
- Covers behavioral, technical, and case interview types

### Resume Workshop
- Upload resume + paste job description
- AI rewrites bullet points to match JD keywords for ATS optimization
- Outputs a tailored PDF resume

### Scout AI Assistant
- In-app AI chat that answers career/networking questions
- Has context about the user's profile, target companies, and activity

## Tech Stack
- **Frontend:** React + TypeScript, hosted on Render (static site)
- **Backend:** Python Flask API, hosted on Render (web service)
- **Database:** Firebase/Firestore (user data, contacts, conversations, usage)
- **Auth:** Firebase Auth + Google OAuth (for Gmail integration)
- **APIs:** People Data Labs (contacts), OpenAI (email/content generation), Stripe (payments), SerpAPI (search)
- **Payments:** Stripe subscriptions with free trial, webhook-based tier management

## Current Metrics (update as needed)
- Website: offerloop.ai
- Chrome Extension: submitted to Chrome Web Store (under review)
- Users: early stage, primarily USC students
- Accelerator: Accepted into UC LAUNCH (Spring 2026)
- Competition: Competing in New Venture Seed Competition (NVSC)

## Pricing
- Free: 5 searches/mo, 3 email drafts/mo
- Pro ($9.99/mo): 50 searches, unlimited drafts, coffee chat prep, resume tailoring
- Elite ($19.99/mo): Unlimited everything, interview prep, Scout AI, priority support

## URL Structure
- Main site: https://offerloop.ai
- App: https://offerloop.ai (same domain, authenticated routes)
- Blog/SEO: TBD (to be built)
- Landing pages: TBD

## Social Accounts
- Reddit: u/Complete_Abroad_4810
- LinkedIn: TBD (company page needed)
- Instagram: TBD
- TikTok: TBD
- X/Twitter: TBD
