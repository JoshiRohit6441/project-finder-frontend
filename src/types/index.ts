export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type ApiResponse<T> = {
  http_status_code: number;
  http_status_msg: string;
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};

export type CountryQuota = {
  country: string;
  countryCode: string;
  targetCount: number;
  location: string;
  state?: string;
  city?: string;
};

export type OutreachMode = "email" | "whatsapp" | "both";

export type CampaignFilters = {
  minRating: number;
  minReviews: number;
  outreachMode?: OutreachMode;
};

export type CampaignStats = {
  discovered: number;
  verified: number;
  qualified: number;
  rejected: number;
  duplicates: number;
  emailsFound: number;
  emailsVerified: number;
  outreachSent: number;
  delivered: number;
  bounced: number;
  replies: number;
  positiveReplies: number;
  aiHandled: number;
  humanReview: number;
  meetings: number;
  conversions: number;
  needsContact?: number;
  emailsSent?: number;
  whatsappSent?: number;
  failedSends?: number;
  called?: number;
  rejectReasons?: Record<string, number>;
};

export type CampaignFunnel = {
  needCall: number;
  called: number;
  emailed: number;
  whatsappSent: number;
  emailReplies: number;
  whatsappReplies: number;
  failedSends: number;
  qualified: number;
  interested: number;
  meetings: number;
  won: number;
  lost: number;
};

export type Campaign = {
  _id: string;
  name: string;
  kind?: string;
  project?: string;
  status: string;
  countries: CountryQuota[];
  categories: string[];
  outreachMode?: OutreachMode;
  filters: CampaignFilters;
  maxScrapeLimit: number;
  stats: CampaignStats;
  createdAt: string;
  updatedAt: string;
  jobs?: ScrapeJob[];
  funnel?: CampaignFunnel;
};

export type ScrapeJob = {
  _id: string;
  campaignId: string;
  country: string;
  countryCode: string;
  location: string;
  targetCount: number;
  maxScrapeLimit: number;
  categories: string[];
  status: string;
  discoveredCount: number;
  qualifiedCount: number;
  rejectedCount: number;
  duplicateCount: number;
  emailsFound: number;
  rejectReasons?: Record<string, number>;
  progress: number;
  error: string;
  createdAt: string;
  updatedAt: string;
};

export type Lead = {
  _id: string;
  campaignId: string;
  jobId: string;
  businessName: string;
  category: string;
  country: string;
  countryCode: string;
  location: string;
  address: string;
  rating: number;
  reviewCount: number;
  hasWebsite: boolean;
  website: string;
  email: string;
  phone: string;
  sourceUrl: string;
  project?: string;
  source?: string;
  parentLeadId?: string;
  closedReason?: string;
  status: string;
  leadScore: number;
  confidence: number;
  aiReason: string;
  pitch?: {
    service: string;
    label: string;
    stack: string;
    angle: string;
    talkingPoints: string[];
  };
  approachServices?: { service: string; label: string; reason: string; evidence: string }[];
  socials?: Record<string, string>;
  emailVerification?: {
    syntax: boolean;
    domain: boolean;
    mx: boolean;
    risk: string;
    valid: boolean;
  };
  createdAt: string;
  timezone?: string;
  followUpCount?: number;
  phoneVerified?: boolean;
  whatsappOptIn?: boolean;
  preferredChannel?: string;
  outreachMode?: OutreachMode;
  needsContact?: boolean;
  lastOutboundChannel?: string;
  assignedTo?: string | { _id: string; name: string; email: string } | null;
  notes?: string;
  lastCallAt?: string;
  lastCallOutcome?: string;
  callLog?: {
    at: string;
    outcome: string;
    note: string;
    userId?: { _id?: string; name?: string; email?: string } | string;
  }[];
  proposalSentAt?: string;
  websiteAudit?: {
    ssl?: boolean;
    mobileFriendly?: boolean;
    speedScore?: number;
    ttfbMs?: number;
    hasBooking?: boolean;
    seoScore?: number;
    hasGoogleAnalytics?: boolean;
    hasGoogleAds?: boolean;
    hasMetaPixel?: boolean;
  };
};

export type MailboxStatus = {
  connected: boolean;
  email: string;
  fromName?: string;
  authType: string;
  lastSyncAt?: string;
  oauthReady: boolean;
  oauthConnected?: boolean;
  dailyLimit?: number;
  hourlyLimit?: number;
};

export type ThreadMessage = {
  _id: string;
  threadId?: string;
  leadId?: string;
  direction: string;
  status: string;
  from: string;
  to: string;
  subject: string;
  bodyText: string;
  classification?: string;
  confidence?: number;
  createdAt: string;
  channel?: "email" | "whatsapp";
  providerStatus?: string;
  templateKind?: string;
  error?: string;
};

export type LeadThread = {
  thread: { _id: string; subject: string; messageCount: number } | null;
  messages: ThreadMessage[];
};

export type ReviewTask = {
  _id: string;
  title: string;
  status: string;
  conversationSummary: string;
  clientRequirement: string;
  aiInterpretation: string;
  proposedResponse: string;
  neededFromUser: string;
  confidence: number;
  classification: string;
  userNotes?: string;
  leadId: string;
  lead?: { businessName: string; email: string; status: string } | null;
  createdAt: string;
};

export type Meeting = {
  _id: string;
  leadId: string;
  title: string;
  startAt: string;
  endAt: string;
  timezone: string;
  status: string;
  notes: string;
  meetLink: string;
  invitedEmails?: string[];
  lead?: { businessName?: string; email?: string } | null;
};

export type Slot = {
  startAt: string;
  endAt: string;
  timezone: string;
  label: string;
};

export type DashboardData = {
  totals: {
    campaigns: number;
    jobs: number;
    leads: number;
    discovered: number;
    verified: number;
    qualified: number;
    rejected: number;
    runningJobs: number;
    queuedJobs: number;
    humanReview: number;
    meetings: number;
    conversions: number;
    lost?: number;
    interested?: number;
    openTasks: number;
    outreachSent: number;
    replies: number;
    needCall?: number;
    called?: number;
    emailsSent?: number;
    whatsappSent?: number;
    failedSends?: number;
    emailReplies?: number;
    whatsappReplies?: number;
  };
  jobByStatus: Record<string, number>;
  leadByStatus: Record<string, number>;
  recentJobs: ScrapeJob[];
  recentLeads: Lead[];
};

export type AppSettings = {
  defaultAi: "gemini" | "openai";
  geminiApiKey: string;
  geminiModel: string;
  geminiEmbeddingModel: string;
  geminiConfigured: boolean;
  openaiApiKey: string;
  openaiModel: string;
  openaiEmbeddingModel: string;
  openaiConfigured: boolean;
  googlePlacesApiKey: string;
  gmailUser: string;
  gmailAppPassword: string;
  gmailFromName: string;
  oauthClientId: string;
  oauthClientSecret: string;
  senderName: string;
  senderProfession: string;
  senderEmail: string;
  senderWhatsapp: string;
  senderPostalAddress: string;
  sendingProvider: "gmail" | "instantly" | "smartlead";
  instantlyApiKey: string;
  smartleadApiKey: string;
  smartleadCampaignId: string;
  extraSmtpAccounts: string;
  whatsappPhoneNumberId: string;
  whatsappAccessToken: string;
  whatsappBusinessId: string;
  whatsappTemplateName: string;
  whatsappTemplateLanguage: string;
  whatsappVerifyToken: string;
  whatsappFollowupTemplate: string;
  whatsappMeetingTemplate: string;
  hunterApiKey: string;
  outreachLanguage: "auto" | "en" | "hi";
  inboxWebhookSecret: string;
  outreachRequireApproval: boolean;
  createLeadsFromInbox: boolean;
  outreachDailyLimit: number;
  outreachHourlyLimit: number;
  salesContext: string;
  followUpMaxAttempts: number;
  followUpIntervalDays: number;
  followUpHoursStart: number;
  followUpHoursEnd: number;
  followUpHolidays: string;
};

export type CreateCampaignInput = {
  name: string;
  project?: string;
  countries: CountryQuota[];
  categories: string[];
  outreachMode?: OutreachMode;
  filters: CampaignFilters;
  maxScrapeLimit: number;
};
