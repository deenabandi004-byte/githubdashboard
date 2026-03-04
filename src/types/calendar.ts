export type ContentStatus =
  | "planned"
  | "drafted"
  | "in_review"
  | "published"
  | "archived";

export type ContentType =
  | "comment"
  | "post"
  | "answer"
  | "blog_post"
  | "email"
  | "reel"
  | "tweet"
  | "carousel"
  | "story"
  | "ad";

export interface ContentItem {
  id: string;
  agentId: string;
  title: string;
  type: ContentType;
  status: ContentStatus;
  body: string;
  platformUrl?: string;
  utmLink: string;
  scheduledDate?: Date;
  publishedAt?: Date;
  createdAt: Date;
  metrics?: {
    impressions?: number;
    clicks?: number;
    signups?: number;
  };
}

export interface CalendarEvent {
  id: string;
  date: string;
  agentId: string;
  title: string;
  type: string;
  status: string;
  notes: string;
  contentId?: string;
  createdAt: Date;
}
