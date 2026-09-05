import { Plus, Trash2 } from "lucide-react";
import { COUNTRIES } from "../../constants";
import { citiesFor, locationQuery, statesFor } from "../../data/locations";
import type { CountryQuota } from "../../types";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";

type Props = {
  value: CountryQuota[];
  onChange: (value: CountryQuota[]) => void;
};

function emptyRow(): CountryQuota {
  return { country: "India", countryCode: "IN", targetCount: 25, location: "", state: "", city: "" };
}

export function CountryQuotaField({ value, onChange }: Props) {
  function update(index: number, patch: Partial<CountryQuota>) {
    onChange(
      value.map((row, i) => {
        if (i !== index) return row;
        const next = { ...row, ...patch };
        next.location = locationQuery(next.state, next.city);
        return next;
      })
    );
  }

  return (
    <div className="space-y-3">
      {value.map((row, index) => {
        const states = statesFor(row.countryCode);
        const cities = citiesFor(row.countryCode, row.state || "");
        return (
          <div key={`${row.countryCode}-${index}`} className="grid gap-3 rounded-xl border border-sand-200 p-3 md:grid-cols-12">
            <Select
              className="md:col-span-3"
              value={row.countryCode}
              onChange={(event) => {
                const selected = COUNTRIES.find((item) => item.code === event.target.value);
                if (!selected) return;
                update(index, { country: selected.name, countryCode: selected.code, state: "", city: "", location: "" });
              }}
            >
              {COUNTRIES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name}
                </option>
              ))}
            </Select>
            <Select
              className="md:col-span-3"
              value={row.state || ""}
              onChange={(event) => update(index, { state: event.target.value, city: "" })}
            >
              <option value="">Any state / region</option>
              {states.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </Select>
            <Select
              className="md:col-span-3"
              value={row.city || ""}
              onChange={(event) => update(index, { city: event.target.value })}
              disabled={!row.state}
            >
              <option value="">{row.state ? "Any city" : "Pick a state first"}</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Select>
            <Input
              className="md:col-span-2"
              type="number"
              min={1}
              value={row.targetCount}
              onChange={(event) => update(index, { targetCount: Number(event.target.value) })}
            />
            <Button
              type="button"
              variant="ghost"
              className="md:col-span-1"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
              disabled={value.length === 1}
            >
              <Trash2 size={16} />
            </Button>
          </div>
        );
      })}
      <Button type="button" variant="secondary" size="sm" onClick={() => onChange([...value, emptyRow()])}>
        <Plus size={16} />
        Add country
      </Button>
    </div>
  );
}
