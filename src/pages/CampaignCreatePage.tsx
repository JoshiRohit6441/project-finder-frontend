import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CountryQuotaField } from "../components/form/CountryQuotaField";
import { TagInput } from "../components/form/TagInput";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field } from "../components/ui/Field";
import { Input } from "../components/ui/Input";
import { PageHeader } from "../components/ui/PageHeader";
import { CATEGORY_SUGGESTIONS } from "../constants";
import { createCampaign } from "../services/api";
import type { CountryQuota } from "../types";

export function CampaignCreatePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [countries, setCountries] = useState<CountryQuota[]>([
    { country: "India", countryCode: "IN", targetCount: 25, location: "", state: "", city: "" },
    { country: "United States", countryCode: "US", targetCount: 35, location: "", state: "", city: "" },
  ]);
  const [categories, setCategories] = useState<string[]>(["restaurant"]);
  const [minRating, setMinRating] = useState(4);
  const [minReviews, setMinReviews] = useState(5);
  const [maxScrapeLimit, setMaxScrapeLimit] = useState(200);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const result = await createCampaign({
        name,
        countries,
        categories,
        outreachMode: "both",
        filters: { minRating, minReviews },
        maxScrapeLimit,
      });
      navigate(`/campaigns/${result.campaign._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create campaign");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="New campaign" description="Find businesses first. On each lead you choose email, WhatsApp, or both — the same conversation can continue on either." />
      <Card className="max-w-3xl">
        <form className="space-y-5" onSubmit={onSubmit}>
          <Field label="Campaign name">
            <Input value={name} onChange={(event) => setName(event.target.value)} required />
          </Field>
          <Field label="Countries and quotas" hint="Pick a state and city to narrow Google Maps search. Leave them on Any to scan multiple cities.">
            <CountryQuotaField value={countries} onChange={setCountries} />
          </Field>
          <Field label="Categories">
            <TagInput value={categories} onChange={setCategories} suggestions={CATEGORY_SUGGESTIONS} placeholder="Type a category and press Enter" />
          </Field>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Minimum rating">
              <Input type="number" min={0} max={5} step={0.1} value={minRating} onChange={(event) => setMinRating(Number(event.target.value))} />
            </Field>
            <Field label="Minimum reviews">
              <Input type="number" min={0} value={minReviews} onChange={(event) => setMinReviews(Number(event.target.value))} />
            </Field>
            <Field label="Max scrape limit">
              <Input type="number" min={1} value={maxScrapeLimit} onChange={(event) => setMaxScrapeLimit(Number(event.target.value))} />
            </Field>
          </div>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex gap-3">
            <Button type="submit" disabled={submitting || !categories.length}>
              {submitting ? "Creating..." : "Create and queue jobs"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/campaigns")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
