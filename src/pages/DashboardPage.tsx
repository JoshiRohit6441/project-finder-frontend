import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { StatCard } from "../components/ui/StatCard";
import { Table } from "../components/ui/Table";
import { useAsync, useInterval } from "../hooks/useAsync";
import { getDashboard } from "../services/api";
import type { Lead, ScrapeJob } from "../types";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(getDashboard, []);
  useInterval(reload, 5000);

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!data) return null;

  const stats = [
    { label: "Campaigns", value: data.totals.campaigns },
    { label: "Running jobs", value: data.totals.runningJobs },
    { label: "Leads found", value: data.totals.discovered },
    { label: "Verified", value: data.totals.verified },
    { label: "Qualified", value: data.totals.qualified },
    { label: "Rejected", value: data.totals.rejected },
    { label: "Human review", value: data.totals.humanReview },
    { label: "Interested", value: data.totals.interested || 0 },
    { label: "Meetings", value: data.totals.meetings },
    { label: "Won", value: data.totals.conversions },
    { label: "Lost", value: data.totals.lost || 0 },
    { label: "Open tasks", value: data.totals.openTasks },
    { label: "Need a call", value: data.totals.needCall || 0 },
    { label: "Called", value: data.totals.called || 0 },
    { label: "Emails sent", value: data.totals.emailsSent || 0 },
    { label: "WhatsApp sent", value: data.totals.whatsappSent || 0 },
    { label: "Failed sends", value: data.totals.failedSends || 0 },
    { label: "Outreach sent", value: data.totals.outreachSent },
    { label: "Email replies", value: data.totals.emailReplies || 0 },
    { label: "WhatsApp replies", value: data.totals.whatsappReplies || 0 },
    { label: "Replies", value: data.totals.replies },
  ];

  return (
    <div>
      <PageHeader title="Overview" description="Live campaign, scrape, and verification progress." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-serif text-xl">Recent jobs</h2>
          {data.recentJobs.length ? (
            <Table
              embedded
              rows={data.recentJobs}
              rowKey={(row) => row._id}
              columns={[
                { key: "country", header: "Country", render: (row: ScrapeJob) => row.country },
                { key: "status", header: "Status", render: (row) => <Badge value={row.status} /> },
                { key: "progress", header: "Progress", render: (row) => `${row.progress}%` },
                { key: "found", header: "Found", render: (row) => row.discoveredCount },
              ]}
            />
          ) : (
            <EmptyState title="No jobs yet" description="Create a campaign to start discovery." />
          )}
        </Card>
        <Card>
          <h2 className="mb-4 font-serif text-xl">Recent leads</h2>
          {data.recentLeads.length ? (
            <Table
              embedded
              rows={data.recentLeads}
              rowKey={(row) => row._id}
              onRowClick={(row) => navigate(`/leads/${row._id}`)}
              columns={[
                { key: "name", header: "Business", value: (row: Lead) => row.businessName, render: (row) => row.businessName },
                { key: "country", header: "Country", render: (row) => row.country },
                { key: "status", header: "Status", render: (row) => <Badge value={row.status} /> },
                { key: "score", header: "Score", render: (row) => row.leadScore },
              ]}
            />
          ) : (
            <EmptyState title="No leads yet" description="Qualified contacts will appear here after scraping." />
          )}
        </Card>
      </div>
    </div>
  );
}
