import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CountryQuotaField } from "../components/form/CountryQuotaField";
import { TagInput } from "../components/form/TagInput";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Checkbox } from "../components/ui/Checkbox";
import { Field } from "../components/ui/Field";
import { Input } from "../components/ui/Input";
import { PageHeader } from "../components/ui/PageHeader";
import { CATEGORY_SUGGESTIONS, PROJECT_OPTIONS } from "../constants";
import { Select } from "../components/ui/Select";
import { createCampaign } from "../services/api";
import type { CountryQuota } from "../types";

export function CampaignCreatePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [project, setProject] = useState("new_website");
  const [countries, setCountries] = useState<CountryQuota[]>([
    { country: "India", countryCode: "IN", targetCount: 25, location: "" },
    { country: "United States", countryCode: "US", targetCount: 35, location: "" },
  ]);
  const [categories, setCategories] = useState<string[]>(["restaurant"]);
  const [minRating, setMinRating] = useState(4);
  const [minReviews, setMinReviews] = useState(5);
  const [excludeWithWebsite, setExcludeWithWebsite] = useState(false);
  const [requireEmail, setRequireEmail] = useState(true);
  const [requirePhone, setRequirePhone] = useState(false);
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
        project,
        countries,
        categories,
        filters: { minRating, minReviews, excludeWithWebsite, requireEmail, requirePhone },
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
      <PageHeader title="New campaign" description="Pick the project you are selling, then set country quotas and filters. A scrape job is queued for each country." />
      <Card className="max-w-3xl">
        <form className="space-y-5" onSubmit={onSubmit}>
          <Field label="Campaign name">
            <Input value={name} onChange={(event) => setName(event.target.value)} required />
          </Field>
          <Field label="Project" hint="Every scraped lead in this campaign is tagged with this project.">
            <Select value={project} onChange={(event) => setProject(event.target.value)}>
              {PROJECT_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Countries and quotas" hint="Target is qualified genuine contacts per country.">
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
          <div className="space-y-2">
            <Checkbox label="Exclude businesses that already have a website" checked={excludeWithWebsite} onChange={(event) => setExcludeWithWebsite(event.target.checked)} />
            <Checkbox label="Only businesses with an email" checked={requireEmail} onChange={(event) => setRequireEmail(event.target.checked)} />
            <Checkbox label="Require phone" checked={requirePhone} onChange={(event) => setRequirePhone(event.target.checked)} />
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
