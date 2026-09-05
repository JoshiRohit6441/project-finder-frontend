import { apiUrl } from "../lib/env";
import type {
  ApiResponse,
  AppSettings,
  Campaign,
  CreateCampaignInput,
  DashboardData,
  Lead,
  LeadThread,
  MailboxStatus,
  Meeting,
  Paginated,
  ReviewTask,
  ScrapeJob,
  Slot,
  ThreadMessage,
  User,
} from "../types";

const TOKEN_KEY = "pf_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(apiUrl(path), { ...options, headers });
  const body = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !body.success) {
    throw new Error(body.message || "Request failed");
  }
  return body.data;
}

export function login(email: string, password: string) {
  return request<{ token: string; user: User }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request<User>("/api/auth/me");
}

export function getDashboard() {
  return request<DashboardData>("/api/dashboard");
}

export function listCampaigns(params?: { page?: number; limit?: number; status?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<Campaign>>(`/api/campaigns${suffix}`);
}

export function createCampaign(payload: CreateCampaignInput) {
  return request<{ campaign: Campaign; jobs: ScrapeJob[] }>("/api/campaigns", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCampaign(id: string) {
  return request<Campaign>(`/api/campaigns/${id}`);
}

export function updateCampaignStatus(id: string, status: string) {
  return request<Campaign>(`/api/campaigns/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function cloneCampaign(id: string) {
  return request<{ campaign: Campaign; jobs: ScrapeJob[] }>(`/api/campaigns/${id}/clone`, { method: "POST" });
}

export function rerunCampaign(id: string) {
  return request<{ campaign: Campaign; jobs: ScrapeJob[] }>(`/api/campaigns/${id}/rerun`, { method: "POST" });
}

export function listJobs(params?: { page?: number; limit?: number; status?: string; campaignId?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.campaignId) query.set("campaignId", params.campaignId);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<ScrapeJob>>(`/api/jobs${suffix}`);
}

export function cancelJob(id: string) {
  return request<ScrapeJob>(`/api/jobs/${id}/cancel`, { method: "POST" });
}

export function retryJob(id: string) {
  return request<ScrapeJob>(`/api/jobs/${id}/retry`, { method: "POST" });
}

export function listLeads(params?: { page?: number; limit?: number; status?: string; campaignId?: string; q?: string; needsContact?: boolean; assignedTo?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.campaignId) query.set("campaignId", params.campaignId);
  if (params?.q) query.set("q", params.q);
  if (params?.needsContact) query.set("needsContact", "true");
  if (params?.assignedTo) query.set("assignedTo", params.assignedTo);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<Lead>>(`/api/leads${suffix}`);
}

export function listCallQueue(params?: { page?: number; limit?: number; campaignId?: string; assignedTo?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.campaignId) query.set("campaignId", params.campaignId);
  if (params?.assignedTo) query.set("assignedTo", params.assignedTo);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<Lead>>(`/api/leads/call-queue${suffix}`);
}

export function listLeadUsers() {
  return request<{ items: User[] }>("/api/leads/users");
}

export function addCallLog(id: string, payload: { outcome: string; note?: string }) {
  return request<Lead>(`/api/leads/${id}/call-log`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function assignLead(id: string, assignedTo: string | null) {
  return request<Lead>(`/api/leads/${id}/assign`, {
    method: "PATCH",
    body: JSON.stringify({ assignedTo }),
  });
}

export function updateLeadNotes(id: string, notes: string) {
  return request<Lead>(`/api/leads/${id}/notes`, {
    method: "PATCH",
    body: JSON.stringify({ notes }),
  });
}

export function findLeadEmail(id: string) {
  return request<Lead>(`/api/leads/${id}/find-email`, { method: "POST" });
}

export function getLead(id: string) {
  return request<Lead>(`/api/leads/${id}`);
}

export function approveLeadOutreach(id: string) {
  return request<Lead>(`/api/leads/${id}/approve-outreach`, { method: "POST" });
}

export function updateLeadStatus(id: string, status: string, reason = "") {
  return request<Lead>(`/api/leads/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, reason }),
  });
}

export function updateLeadFlags(
  id: string,
  flags: { phoneVerified?: boolean; whatsappOptIn?: boolean; preferredChannel?: "email" | "whatsapp" | "both"; lawfulBasis?: string; consent?: boolean }
) {
  return request<Lead>(`/api/leads/${id}/flags`, {
    method: "PATCH",
    body: JSON.stringify(flags),
  });
}

export function updateLeadContact(
  id: string,
  contact: { email?: string; phone?: string; whatsappOptIn?: boolean }
) {
  return request<Lead>(`/api/leads/${id}/contact`, {
    method: "PATCH",
    body: JSON.stringify(contact),
  });
}

export function sendLeadProposal(id: string, notes = "") {
  return request<{ lead: Lead; message: ThreadMessage }>(`/api/leads/${id}/proposal`, {
    method: "POST",
    body: JSON.stringify({ notes }),
  });
}

export function completeMeeting(id: string, notes = "") {
  return request<Meeting>(`/api/meetings/${id}/complete`, {
    method: "POST",
    body: JSON.stringify({ notes }),
  });
}

export function getMailboxStatus() {
  return request<MailboxStatus>("/api/mailbox/status");
}

export function getMailboxOauthUrl() {
  return request<{ url: string }>("/api/mailbox/oauth/url");
}

export function pollMailbox() {
  return request<MailboxStatus & { polled: boolean }>("/api/mailbox/poll", { method: "POST" });
}

export function listMailboxMessages(params?: { page?: number; limit?: number; leadId?: string; channel?: "email" | "whatsapp" }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.leadId) query.set("leadId", params.leadId);
  if (params?.channel) query.set("channel", params.channel);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<ThreadMessage & { lead?: { businessName: string; email: string } | null }>>(
    `/api/mailbox/messages${suffix}`
  );
}

export function getLeadThread(id: string) {
  return request<LeadThread>(`/api/outreach/leads/${id}/thread`);
}

export function prepareOutreach(id: string, channel?: "email" | "whatsapp", templateKind?: "intro" | "followup" | "meeting") {
  return request<{ message: ThreadMessage }>(`/api/outreach/leads/${id}/prepare`, {
    method: "POST",
    body: JSON.stringify({ channel, templateKind }),
  });
}

export function sendOutreach(id: string, payload?: { channel?: "email" | "whatsapp"; body?: string; templateKind?: "intro" | "followup" | "meeting" }) {
  return request<ThreadMessage>(`/api/outreach/leads/${id}/send`, {
    method: "POST",
    body: JSON.stringify(payload || {}),
  });
}

export function approveMessage(messageId: string, body?: string) {
  return request<ThreadMessage>(`/api/outreach/messages/${messageId}/approve`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export function listTasks(params?: { page?: number; limit?: number; status?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<ReviewTask>>(`/api/tasks${suffix}`);
}

export function getTask(id: string) {
  return request<ReviewTask>(`/api/tasks/${id}`);
}

export function resolveTask(id: string, notes: string) {
  return request<{ task: ReviewTask }>(`/api/tasks/${id}/resolve`, {
    method: "POST",
    body: JSON.stringify({ notes }),
  });
}

export function listMeetings(params?: { page?: number; limit?: number; leadId?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.leadId) query.set("leadId", params.leadId);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Paginated<Meeting>>(`/api/meetings${suffix}`);
}

export function getMeetingSlots(leadId: string) {
  return request<{ timezone: string; slots: Slot[] }>(`/api/meetings/slots/${leadId}`);
}

export function createMeeting(payload: { leadId: string; startAt: string; endAt: string; notes?: string }) {
  return request<Meeting>("/api/meetings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function inviteToMeeting(id: string, emails: string[]) {
  return request<Meeting>(`/api/meetings/${id}/invite`, {
    method: "POST",
    body: JSON.stringify({ emails }),
  });
}

export function getSettings() {
  return request<AppSettings>("/api/settings");
}

export function saveSettings(payload: Omit<AppSettings, "geminiConfigured" | "openaiConfigured">) {
  return request<AppSettings>("/api/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function unsubscribePublic(token: string) {
  return request<{ unsubscribed: boolean; email: string }>("/api/public/unsubscribe", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}
