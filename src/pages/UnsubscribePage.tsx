import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { unsubscribePublic } from "../services/api";

export function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(
    token ? "Click below if you no longer want outreach emails." : "Missing unsubscribe token."
  );
  const [done, setDone] = useState(!token);

  async function confirm() {
    setBusy(true);
    try {
      const result = await unsubscribePublic(token);
      setMessage(`${result.email} will not receive further outreach.`);
      setDone(true);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not unsubscribe.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-sand-50 px-4">
      <Card className="max-w-md text-center">
        <h1 className="font-serif text-3xl">Unsubscribe</h1>
        <p className="mt-3 text-sm text-ink-700">{message}</p>
        {!done ? (
          <Button className="mt-5" disabled={busy} onClick={confirm}>
            {busy ? "Updating..." : "Confirm unsubscribe"}
          </Button>
        ) : null}
      </Card>
    </div>
  );
}
