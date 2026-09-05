import { FormEvent, type ReactNode, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Checkbox } from "../components/ui/Checkbox";
import { Field } from "../components/ui/Field";
import { Input } from "../components/ui/Input";
import { PageHeader } from "../components/ui/PageHeader";
import { Select } from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { Textarea } from "../components/ui/Textarea";
import {
  GEMINI_CHAT_MODELS,
  GEMINI_EMBED_MODELS,
  OPENAI_CHAT_MODELS,
  OPENAI_EMBED_MODELS,
} from "../constants";
import { cn } from "../lib/cn";
import { getSettings, saveSettings } from "../services/api";
import type { AppSettings } from "../types";

type FormState = Omit<AppSettings, "geminiConfigured" | "openaiConfigured">;

const emptyForm: FormState = {
  defaultAi: "gemini",
  geminiApiKey: "",
  geminiModel: "gemini-3.6-flash",
  geminiEmbeddingModel: "text-embedding-004",
  openaiApiKey: "",
  openaiModel: "gpt-4o-mini",
  openaiEmbeddingModel: "text-embedding-3-small",
  googlePlacesApiKey: "",
  gmailUser: "",
  gmailAppPassword: "",
  gmailFromName: "Project Finder",
  oauthClientId: "",
  oauthClientSecret: "",
  senderName: "",
  senderProfession: "",
  senderEmail: "",
  senderWhatsapp: "",
  senderPostalAddress: "",
  sendingProvider: "gmail",
  instantlyApiKey: "",
  smartleadApiKey: "",
  smartleadCampaignId: "",
  extraSmtpAccounts: "",
  whatsappPhoneNumberId: "",
  whatsappAccessToken: "",
  whatsappBusinessId: "",
  whatsappTemplateName: "",
  whatsappTemplateLanguage: "en",
  whatsappVerifyToken: "",
  whatsappFollowupTemplate: "",
  whatsappMeetingTemplate: "",
  hunterApiKey: "",
  outreachLanguage: "auto",
  inboxWebhookSecret: "",
  outreachRequireApproval: true,
  createLeadsFromInbox: false,
  outreachDailyLimit: 40,
  outreachHourlyLimit: 8,
  salesContext: "",
  followUpMaxAttempts: 3,
  followUpIntervalDays: 3,
  followUpHoursStart: 9,
  followUpHoursEnd: 18,
  followUpHolidays: "",
};

function withCustomOption(options: string[], value: string) {
  return options.includes(value) || !value ? options : [value, ...options];
}

function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        ok ? "bg-emerald-50 text-emerald-800" : "bg-sand-100 text-ink-700/70"
      )}
    >
      {ok ? "Saved" : "Not set"} · {label}
    </span>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-serif text-lg text-ink-900">{title}</h2>
        {hint ? <p className="text-xs text-ink-700/60">{hint}</p> : null}
      </div>
      {children}
    </Card>
  );
}

export function SettingsPage() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [geminiReady, setGeminiReady] = useState(false);
  const [openaiReady, setOpenaiReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings()
      .then((data) => {
        const { geminiConfigured, openaiConfigured, ...rest } = data;
        setForm({ ...emptyForm, ...rest, createLeadsFromInbox: Boolean(rest.createLeadsFromInbox) });
        setGeminiReady(geminiConfigured);
        setOpenaiReady(openaiConfigured);
      })
      .catch((err: Error) => toast.error(err.message || "Could not load settings"))
      .finally(() => setLoading(false));
  }, []);

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const data = await saveSettings({
        ...form,
        outreachDailyLimit: Number(form.outreachDailyLimit),
        outreachHourlyLimit: Number(form.outreachHourlyLimit),
        followUpMaxAttempts: Number(form.followUpMaxAttempts),
        followUpIntervalDays: Number(form.followUpIntervalDays),
        followUpHoursStart: Number(form.followUpHoursStart),
        followUpHoursEnd: Number(form.followUpHoursEnd),
      });
      const { geminiConfigured, openaiConfigured, ...rest } = data;
      setForm(rest);
      setGeminiReady(geminiConfigured);
      setOpenaiReady(openaiConfigured);
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        className="mb-5"
        title="Settings"
        description="API keys, mailbox, sender, and send limits. Infra stays in .env."
        action={
          <Button type="submit" form="settings-form" disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
        }
      />
      <form id="settings-form" className="grid gap-4 xl:grid-cols-2" onSubmit={onSubmit}>
        <Section title="AI providers" hint={`Active: ${form.defaultAi === "openai" ? "OpenAI" : "Gemini"}`}>
          <div className="grid gap-3 sm:grid-cols-[180px_1fr] sm:items-end">
            <Field label="Default provider">
              <Select
                value={form.defaultAi}
                onChange={(event) => patch("defaultAi", event.target.value as FormState["defaultAi"])}
              >
                <option value="gemini">Gemini</option>
                <option value="openai">OpenAI</option>
              </Select>
            </Field>
            <p className="text-xs text-ink-700/65">
              Verify, pitch, outreach, replies, and search use this provider.
              {form.defaultAi === "openai" && !openaiReady ? " Add an OpenAI key." : null}
              {form.defaultAi === "gemini" && !geminiReady ? " Add a Gemini key." : null}
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-sand-200 bg-sand-50/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink-900">Gemini</h3>
                <Status ok={geminiReady} label="key" />
              </div>
              <Field label="API key" hint="Leave masked to keep the current key.">
                <Input
                  type="password"
                  autoComplete="off"
                  value={form.geminiApiKey}
                  onChange={(event) => patch("geminiApiKey", event.target.value)}
                  placeholder={geminiReady ? "Key saved" : "Paste Gemini API key"}
                />
              </Field>
              <Field label="Chat model">
                <Select value={form.geminiModel} onChange={(event) => patch("geminiModel", event.target.value)}>
                  {withCustomOption(GEMINI_CHAT_MODELS, form.geminiModel).map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Embedding">
                <Select
                  value={form.geminiEmbeddingModel}
                  onChange={(event) => patch("geminiEmbeddingModel", event.target.value)}
                >
                  {withCustomOption(GEMINI_EMBED_MODELS, form.geminiEmbeddingModel).map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="space-y-3 rounded-xl border border-sand-200 bg-sand-50/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink-900">OpenAI</h3>
                <Status ok={openaiReady} label="key" />
              </div>
              <Field label="API key" hint="Leave masked to keep the current key.">
                <Input
                  type="password"
                  autoComplete="off"
                  value={form.openaiApiKey}
                  onChange={(event) => patch("openaiApiKey", event.target.value)}
                  placeholder={openaiReady ? "Key saved" : "Paste OpenAI API key"}
                />
              </Field>
              <Field label="Chat model">
                <Select value={form.openaiModel} onChange={(event) => patch("openaiModel", event.target.value)}>
                  {withCustomOption(OPENAI_CHAT_MODELS, form.openaiModel).map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Embedding">
                <Select
                  value={form.openaiEmbeddingModel}
                  onChange={(event) => patch("openaiEmbeddingModel", event.target.value)}
                >
                  {withCustomOption(OPENAI_EMBED_MODELS, form.openaiEmbeddingModel).map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Mailbox & Google" hint="Places scrape · Gmail send · Meet / Calendar">
          <Field label="Places API key" hint="Used by the scraper. Leave masked to keep the current key.">
            <Input
              type="password"
              autoComplete="off"
              value={form.googlePlacesApiKey}
              onChange={(event) => patch("googlePlacesApiKey", event.target.value)}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Mailbox email">
              <Input type="email" value={form.gmailUser} onChange={(event) => patch("gmailUser", event.target.value)} />
            </Field>
            <Field label="From name">
              <Input value={form.gmailFromName} onChange={(event) => patch("gmailFromName", event.target.value)} />
            </Field>
          </div>
          <Field label="App password" hint="Leave masked to keep the current password.">
            <Input
              type="password"
              autoComplete="off"
              value={form.gmailAppPassword}
              onChange={(event) => patch("gmailAppPassword", event.target.value)}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="OAuth client ID">
              <Input value={form.oauthClientId} onChange={(event) => patch("oauthClientId", event.target.value)} />
            </Field>
            <Field label="OAuth client secret" hint="Leave masked to keep the current secret.">
              <Input
                type="password"
                autoComplete="off"
                value={form.oauthClientSecret}
                onChange={(event) => patch("oauthClientSecret", event.target.value)}
              />
            </Field>
          </div>
          <p className="text-xs text-ink-700/60">
            After saving, open Mailbox and connect Google OAuth so Meet links and Calendar invites work.
          </p>
        </Section>

        <Section title="Sender profile" hint="Added to every outreach, follow-up, and reply">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name">
              <Input value={form.senderName} onChange={(event) => patch("senderName", event.target.value)} />
            </Field>
            <Field label="Profession">
              <Input value={form.senderProfession} onChange={(event) => patch("senderProfession", event.target.value)} />
            </Field>
            <Field label="Contact email">
              <Input type="email" value={form.senderEmail} onChange={(event) => patch("senderEmail", event.target.value)} />
            </Field>
            <Field label="WhatsApp">
              <Input value={form.senderWhatsapp} onChange={(event) => patch("senderWhatsapp", event.target.value)} />
            </Field>
          </div>
          <Field label="Postal / business address" hint="Required on cold email footers (CAN-SPAM).">
            <Input
              value={form.senderPostalAddress}
              onChange={(event) => patch("senderPostalAddress", event.target.value)}
              placeholder="Street, city, country"
            />
          </Field>
        </Section>

        <Section title="Sending infra" hint="Do not scale on one unwarmed Gmail">
          <Field label="Provider">
            <Select
              value={form.sendingProvider}
              onChange={(event) => patch("sendingProvider", event.target.value as FormState["sendingProvider"])}
            >
              <option value="gmail">Gmail / warmed SMTP domains</option>
              <option value="instantly">Instantly</option>
              <option value="smartlead">Smartlead</option>
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Instantly API key">
              <Input
                type="password"
                autoComplete="off"
                value={form.instantlyApiKey}
                onChange={(event) => patch("instantlyApiKey", event.target.value)}
              />
            </Field>
            <Field label="Smartlead API key">
              <Input
                type="password"
                autoComplete="off"
                value={form.smartleadApiKey}
                onChange={(event) => patch("smartleadApiKey", event.target.value)}
              />
            </Field>
          </div>
          <Field label="Smartlead campaign id">
            <Input value={form.smartleadCampaignId} onChange={(event) => patch("smartleadCampaignId", event.target.value)} />
          </Field>
          <Field label="Extra warmed mailboxes" hint="One per line: email|appPassword|dailyLimit">
            <Textarea
              className="min-h-[80px]"
              value={form.extraSmtpAccounts}
              onChange={(event) => patch("extraSmtpAccounts", event.target.value)}
            />
          </Field>
        </Section>

        <Section title="WhatsApp Business" hint="First outbound is an approved template only">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Phone number id">
              <Input value={form.whatsappPhoneNumberId} onChange={(event) => patch("whatsappPhoneNumberId", event.target.value)} />
            </Field>
            <Field label="Access token">
              <Input
                type="password"
                autoComplete="off"
                value={form.whatsappAccessToken}
                onChange={(event) => patch("whatsappAccessToken", event.target.value)}
              />
            </Field>
            <Field label="Template name">
              <Input value={form.whatsappTemplateName} onChange={(event) => patch("whatsappTemplateName", event.target.value)} />
            </Field>
            <Field label="Template language">
              <Input value={form.whatsappTemplateLanguage} onChange={(event) => patch("whatsappTemplateLanguage", event.target.value)} />
            </Field>
            <Field label="Follow-up template">
              <Input value={form.whatsappFollowupTemplate} onChange={(event) => patch("whatsappFollowupTemplate", event.target.value)} />
            </Field>
            <Field label="Meeting template">
              <Input value={form.whatsappMeetingTemplate} onChange={(event) => patch("whatsappMeetingTemplate", event.target.value)} />
            </Field>
          </div>
          <Field label="Webhook verify token" hint="Meta webhook URL: /api/whatsapp/webhook">
            <Input
              type="password"
              autoComplete="off"
              value={form.whatsappVerifyToken}
              onChange={(event) => patch("whatsappVerifyToken", event.target.value)}
            />
          </Field>
          <Field label="Inbox webhook secret" hint="POST /api/mailbox/inbound-webhook with header X-Webhook-Secret">
            <Input
              type="password"
              autoComplete="off"
              value={form.inboxWebhookSecret}
              onChange={(event) => patch("inboxWebhookSecret", event.target.value)}
            />
          </Field>
        </Section>

        <Section title="Outreach rules">
          <div className="space-y-2">
            <Checkbox
              label="Require approval before sending outreach"
              checked={form.outreachRequireApproval}
              onChange={(event) => patch("outreachRequireApproval", event.target.checked)}
            />
            <Checkbox
              label="Create leads from unknown inbox emails"
              checked={form.createLeadsFromInbox}
              onChange={(event) => patch("createLeadsFromInbox", event.target.checked)}
            />
          </div>
          <p className="text-xs text-ink-700/60">
            Inbox lead create is off by default. When on, a stranger emailing the mailbox starts a new inbound lead.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Daily send limit">
              <Input
                type="number"
                min={1}
                max={500}
                value={form.outreachDailyLimit}
                onChange={(event) => patch("outreachDailyLimit", Number(event.target.value))}
              />
            </Field>
            <Field label="Hourly send limit">
              <Input
                type="number"
                min={1}
                max={100}
                value={form.outreachHourlyLimit}
                onChange={(event) => patch("outreachHourlyLimit", Number(event.target.value))}
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="First-touch language" hint="India + Auto writes Hindi with one English line.">
              <Select
                value={form.outreachLanguage}
                onChange={(event) => patch("outreachLanguage", event.target.value as FormState["outreachLanguage"])}
              >
                <option value="auto">Auto (India → Hindi + English)</option>
                <option value="en">English only</option>
                <option value="hi">Hindi + English line</option>
              </Select>
            </Field>
            <Field label="Hunter API key" hint="Optional. Finds emails from a website domain.">
              <Input
                type="password"
                autoComplete="off"
                value={form.hunterApiKey}
                onChange={(event) => patch("hunterApiKey", event.target.value)}
                placeholder="Leave masked to keep the current key"
              />
            </Field>
          </div>
          <Field label="Sales context" hint="Given to the default AI for outreach and replies.">
            <Textarea
              className="min-h-[120px]"
              value={form.salesContext}
              onChange={(event) => patch("salesContext", event.target.value)}
              required
            />
          </Field>
        </Section>

        <div className="xl:col-span-2">
        <Section title="Follow-up">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Max attempts">
              <Input
                type="number"
                min={0}
                max={10}
                value={form.followUpMaxAttempts}
                onChange={(event) => patch("followUpMaxAttempts", Number(event.target.value))}
              />
            </Field>
            <Field label="Interval (days)">
              <Input
                type="number"
                min={1}
                max={30}
                value={form.followUpIntervalDays}
                onChange={(event) => patch("followUpIntervalDays", Number(event.target.value))}
              />
            </Field>
            <Field label="Hours start">
              <Input
                type="number"
                min={0}
                max={23}
                value={form.followUpHoursStart}
                onChange={(event) => patch("followUpHoursStart", Number(event.target.value))}
              />
            </Field>
            <Field label="Hours end">
              <Input
                type="number"
                min={1}
                max={24}
                value={form.followUpHoursEnd}
                onChange={(event) => patch("followUpHoursEnd", Number(event.target.value))}
              />
            </Field>
          </div>
          <Field label="Holidays" hint="Comma-separated YYYY-MM-DD dates.">
            <Input
              value={form.followUpHolidays}
              onChange={(event) => patch("followUpHolidays", event.target.value)}
              placeholder="2026-01-26, 2026-08-15"
            />
          </Field>
        </Section>
        </div>
      </form>
    </div>
  );
}
