import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { ProgressBar } from "../components/ui/ProgressBar";
import { Spinner } from "../components/ui/Spinner";
import { StatCard } from "../components/ui/StatCard";
import { Table } from "../components/ui/Table";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { getCampaign, updateCampaignStatus } from "../services/api";
import type { ScrapeJob } from "../types";

export function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => getCampaign(id!), [id]);
  useLiveEvents(["jobs", "leads"], () => reload(true));

  async function changeStatus(status: string) {
    if (!id) return;
    await updateCampaignStatus(id, status);
    reload();
  }

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!data) return null;

  const jobs = data.jobs || [];
  const jobsFinished =
    jobs.length > 0 && jobs.every((job) => ["completed", "failed", "cancelled"].includes(job.status));
  const campaignClosed = ["completed", "cancelled"].includes(data.status) || jobsFinished;

  return (
    <div>
      <PageHeader
        title={data.name}
        description={`${data.categories.join(", ")} · ${data.outreachMode === "whatsapp" ? "WhatsApp" : "Email"} · max scrape ${data.maxScrapeLimit}`}
        action={
          campaignClosed ? null : (
            <div className="flex gap-2">
              {data.status === "active" ? (
                <Button variant="secondary" onClick={() => changeStatus("paused")}>
                  Pause
                </Button>
              ) : null}
              {data.status === "paused" ? <Button onClick={() => changeStatus("active")}>Resume</Button> : null}
              <Button variant="danger" onClick={() => changeStatus("cancelled")}>
                Cancel
              </Button>
            </div>
          )
        }
      />
      <div className="mb-6 flex items-center gap-3">
        <Badge value={data.status === "cancelled" ? "cancelled" : campaignClosed ? "completed" : data.status} />
        <span className="text-sm text-ink-700/70">
          {data.countries.map((item) => `${item.country} ${item.targetCount}`).join(" · ")}
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Discovered" value={data.stats.discovered} />
        <StatCard label="Verified" value={data.stats.verified} />
        <StatCard label="Qualified" value={data.stats.qualified} />
        <StatCard label="Rejected" value={data.stats.rejected} />
        <StatCard label="Duplicates" value={data.stats.duplicates} />
        <StatCard label="Emails found" value={data.stats.emailsFound} />
        <StatCard label="Need a call" value={data.stats.needsContact || 0} />
        <StatCard label="Human review" value={data.stats.humanReview} />
        <StatCard label="Meetings" value={data.stats.meetings} />
      </div>
      {data.stats.rejectReasons && Object.keys(data.stats.rejectReasons).length ? (
        <p className="mt-3 text-xs text-ink-700/70">
          Rejected for{" "}
          {Object.entries(data.stats.rejectReasons)
            .sort((a, b) => b[1] - a[1])
            .map(([reason, count]) => `${reason.replace(/_/g, " ")} ${count}`)
            .join(" · ")}
        </p>
      ) : null}
      <Card className="mt-8">
        <h2 className="mb-4 font-serif text-xl">Scrape jobs</h2>
        <Table
          embedded
          rows={jobs}
          rowKey={(row) => row._id}
          columns={[
            {
              key: "country",
              header: "Country",
              value: (row: ScrapeJob) => `${row.country} ${row.location}`.trim(),
              render: (row) => `${row.country} ${row.location}`.trim(),
            },
            { key: "status", header: "Status", value: (row) => row.status, render: (row) => <Badge value={row.status} /> },
            {
              key: "progress",
              header: "Progress",
              render: (row) => (
                <div className="min-w-32 space-y-1">
                  <ProgressBar value={row.progress} />
                  <p className="text-xs text-ink-700/70">
                    {row.discoveredCount}/{row.targetCount}
                  </p>
                </div>
              ),
            },
            { key: "qualified", header: "Qualified", render: (row) => row.qualifiedCount },
            {
              key: "rejected",
              header: "Rejected",
              render: (row) => (
                <div>
                  <p>{row.rejectedCount}</p>
                  {row.rejectReasons && Object.keys(row.rejectReasons).length ? (
                    <p className="text-xs text-ink-700/70">
                      {Object.entries(row.rejectReasons)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 3)
                        .map(([reason, count]) => `${reason.replace(/_/g, " ")} ${count}`)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>
              ),
            },
            { key: "error", header: "Error", render: (row) => row.error || "—" },
            {
              key: "leads",
              header: "",
              render: (row) => (
                <Button size="sm" variant="secondary" onClick={() => navigate(`/leads?campaignId=${row.campaignId}`)}>
                  Leads
                </Button>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
