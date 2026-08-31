import { FormEvent, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field } from "../components/ui/Field";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Textarea } from "../components/ui/Textarea";
import { useAsync } from "../hooks/useAsync";
import { getTask, resolveTask } from "../services/api";

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useAsync(() => getTask(id!), [id]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!id) return;
    setSaving(true);
    setSaveError("");
    try {
      await resolveTask(id, notes);
      navigate("/tasks");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not send reply");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!data) return null;

  return (
    <div>
      <PageHeader title={data.title} description={data.lead?.businessName} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4 text-sm">
          <div className="flex gap-2">
            <Badge value={data.status} />
            <Badge value={data.classification || "review"} />
          </div>
          <p><strong>What the client asked</strong><br />{data.clientRequirement || "—"}</p>
          <p><strong>Conversation</strong><br />{data.conversationSummary || "—"}</p>
          <p><strong>AI reading</strong><br />{data.aiInterpretation || "—"}</p>
          <p><strong>Proposed reply</strong><br />{data.proposedResponse || "—"}</p>
          <p><strong>Needed from you</strong><br />{data.neededFromUser || "—"}</p>
          <p>Confidence: {data.confidence}</p>
        </Card>
        <Card>
          {data.status === "resolved" ? (
            <p className="text-sm text-ink-700">This task is already resolved.</p>
          ) : (
            <form className="space-y-4" onSubmit={onSubmit}>
              <Field label="Your notes for the next email" hint="Pricing, availability, or any fact the AI must not invent.">
                <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} required />
              </Field>
              {saveError ? <p className="text-sm text-red-700">{saveError}</p> : null}
              <Button type="submit" disabled={saving}>
                {saving ? "Sending..." : "Send next email"}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
