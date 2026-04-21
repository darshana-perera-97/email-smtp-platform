export interface Email {
  id: string;
  threadId?: string;
  from: {
    name: string;
    email: string;
    avatar?: string;
  };
  to?: string;
  cc?: string;
  bcc?: string;
  subject: string;
  preview: string;
  body: string;
  timestamp: Date;
  read: boolean;
  starred: boolean;
  folder: "inbox" | "sent" | "drafts" | "trash";
  labels?: string[];
}

export interface EmailAccount {
  id: string;
  name: string;
  email: string;
  provider: string;
  avatar?: string;
  plan: "free" | "basic" | "pro";
}

export const mockAccounts: EmailAccount[] = [
  {
    id: "1",
    name: "Personal",
    email: "you@gmail.com",
    provider: "Gmail",
    plan: "basic",
  },
  {
    id: "2",
    name: "Work",
    email: "you@company.com",
    provider: "Outlook",
    plan: "basic",
  },
];

export const mockEmails: Email[] = [
  {
    id: "1",
    from: {
      name: "Sarah Chen",
      email: "sarah.chen@acme.com",
    },
    subject: "Q1 Marketing Campaign Results",
    preview: "Hi team, I wanted to share the incredible results from our Q1 campaign...",
    body: `Hi team,

I wanted to share the incredible results from our Q1 marketing campaign. We've exceeded our targets by 35% and saw a significant increase in engagement across all channels.

Key highlights:
- Email open rate: 42% (industry average: 21%)
- Click-through rate: 8.5% (industry average: 3.2%)
- Conversion rate: 4.2% (previous quarter: 2.8%)

I've attached the detailed analytics report for your review. Let's schedule a meeting next week to discuss Q2 strategy.

Best regards,
Sarah Chen
Marketing Director`,
    timestamp: new Date("2026-04-15T09:30:00"),
    read: false,
    starred: true,
    folder: "inbox",
    labels: ["work", "important"],
  },
  {
    id: "2",
    from: {
      name: "GitHub",
      email: "noreply@github.com",
    },
    subject: "[Design System] New pull request #347",
    preview: "A new pull request has been opened on your repository...",
    body: `Hello,

A new pull request has been opened on your repository "design-system-v2".

PR #347: Update button component with new variants
Author: @designlead
Status: Ready for review

You can review and merge this pull request at:
https://github.com/yourorg/design-system-v2/pull/347

Thanks,
The GitHub Team`,
    timestamp: new Date("2026-04-15T08:15:00"),
    read: false,
    starred: false,
    folder: "inbox",
    labels: ["github", "development"],
  },
  {
    id: "3",
    from: {
      name: "Alex Rodriguez",
      email: "alex.r@techstartup.io",
    },
    subject: "Coffee catch-up next week?",
    preview: "Hey! It's been a while since we caught up. Would you be free for coffee...",
    body: `Hey!

It's been a while since we caught up. Would you be free for coffee next week? I'd love to hear about what you've been working on and share some exciting updates from my side.

How does Tuesday or Wednesday afternoon work for you? There's a great new café that opened downtown.

Looking forward to hearing from you!

Best,
Alex`,
    timestamp: new Date("2026-04-14T16:45:00"),
    read: true,
    starred: false,
    folder: "inbox",
  },
  {
    id: "4",
    from: {
      name: "LinkedIn",
      email: "notifications@linkedin.com",
    },
    subject: "You appeared in 12 searches this week",
    preview: "Your profile is getting noticed! Here's who's been viewing your profile...",
    body: `Hi there,

Your profile is getting noticed! Here's who's been viewing your profile this week.

You appeared in 12 searches this week
8 people viewed your profile
3 new connection requests

Keep your profile updated to increase your visibility.

Best,
LinkedIn Team`,
    timestamp: new Date("2026-04-14T10:00:00"),
    read: true,
    starred: false,
    folder: "inbox",
    labels: ["social"],
  },
  {
    id: "5",
    from: {
      name: "Design Weekly",
      email: "newsletter@designweekly.com",
    },
    subject: "🎨 This week's top design inspiration",
    preview: "Curated collection of the best design work, articles, and resources...",
    body: `Hi Designer,

This week's curated collection of the best design work, articles, and resources from around the web.

Featured This Week:
1. The Evolution of Minimalist Design
2. Color Theory for Digital Products
3. Micro-interactions That Delight Users

Plus interviews with top designers from Figma, Stripe, and Airbnb.

Happy designing!
The Design Weekly Team`,
    timestamp: new Date("2026-04-13T12:00:00"),
    read: true,
    starred: false,
    folder: "inbox",
    labels: ["newsletter"],
  },
];

export const mockUsers = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    plan: "Pro",
    status: "active",
    accounts: 8,
    lastActive: "2 hours ago",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    plan: "Basic",
    status: "active",
    accounts: 3,
    lastActive: "1 day ago",
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike@example.com",
    plan: "Starter",
    status: "active",
    accounts: 1,
    lastActive: "Just now",
  },
  {
    id: "4",
    name: "Emily Davis",
    email: "emily@example.com",
    plan: "Basic",
    status: "inactive",
    accounts: 4,
    lastActive: "1 week ago",
  },
];
