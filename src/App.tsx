import { lazy, Suspense, type ComponentType } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Spinner } from "./components/ui/Spinner";
import { AuthProvider } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";

function lazyNamed<T extends Record<string, ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) {
  return lazy(() => loader().then((mod) => ({ default: mod[name] })));
}

const CampaignCreatePage = lazyNamed(() => import("./pages/CampaignCreatePage"), "CampaignCreatePage");
const CampaignDetailPage = lazyNamed(() => import("./pages/CampaignDetailPage"), "CampaignDetailPage");
const CampaignsPage = lazyNamed(() => import("./pages/CampaignsPage"), "CampaignsPage");
const DashboardPage = lazyNamed(() => import("./pages/DashboardPage"), "DashboardPage");
const JobsPage = lazyNamed(() => import("./pages/JobsPage"), "JobsPage");
const LeadDetailPage = lazyNamed(() => import("./pages/LeadDetailPage"), "LeadDetailPage");
const LeadsPage = lazyNamed(() => import("./pages/LeadsPage"), "LeadsPage");
const MailboxPage = lazyNamed(() => import("./pages/MailboxPage"), "MailboxPage");
const WhatsAppPage = lazyNamed(() => import("./pages/WhatsAppPage"), "WhatsAppPage");
const InboxPage = lazyNamed(() => import("./pages/InboxPage"), "InboxPage");
const CallQueuePage = lazyNamed(() => import("./pages/CallQueuePage"), "CallQueuePage");
const MeetingsPage = lazyNamed(() => import("./pages/MeetingsPage"), "MeetingsPage");
const SettingsPage = lazyNamed(() => import("./pages/SettingsPage"), "SettingsPage");
const TaskDetailPage = lazyNamed(() => import("./pages/TaskDetailPage"), "TaskDetailPage");
const TasksPage = lazyNamed(() => import("./pages/TasksPage"), "TasksPage");
const UnsubscribePage = lazyNamed(() => import("./pages/UnsubscribePage"), "UnsubscribePage");

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unsubscribe" element={<UnsubscribePage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/campaigns" element={<CampaignsPage />} />
                <Route path="/campaigns/new" element={<CampaignCreatePage />} />
                <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/leads" element={<LeadsPage />} />
                <Route path="/leads/:id" element={<LeadDetailPage />} />
                <Route path="/calls" element={<CallQueuePage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/tasks/:id" element={<TaskDetailPage />} />
                <Route path="/meetings" element={<MeetingsPage />} />
                <Route path="/inbox" element={<InboxPage />} />
                <Route path="/mailbox" element={<MailboxPage />} />
                <Route path="/whatsapp" element={<WhatsAppPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
