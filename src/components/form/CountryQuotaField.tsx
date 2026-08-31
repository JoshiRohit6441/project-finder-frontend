import { Plus, Trash2 } from "lucide-react";
import { COUNTRIES } from "../../constants";
import type { CountryQuota } from "../../types";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";

type Props = {
  value: CountryQuota[];
  onChange: (value: CountryQuota[]) => void;
};

function emptyRow(): CountryQuota {
  return { country: "India", countryCode: "IN", targetCount: 25, location: "" };
}

export function CountryQuotaField({ value, onChange }: Props) {
  function update(index: number, patch: Partial<CountryQuota>) {
    onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-3">
      {value.map((row, index) => (
        <div key={`${row.countryCode}-${index}`} className="grid gap-3 rounded-xl border border-sand-200 p-3 md:grid-cols-12">
          <Select
            className="md:col-span-4"
            value={row.countryCode}
            onChange={(event) => {
              const selected = COUNTRIES.find((item) => item.code === event.target.value);
              if (!selected) return;
              update(index, { country: selected.name, countryCode: selected.code });
            }}
          >
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </Select>
          <Input
            className="md:col-span-3"
            type="number"
            min={1}
            value={row.targetCount}
            onChange={(event) => update(index, { targetCount: Number(event.target.value) })}
          />
          <Input
            className="md:col-span-4"
            placeholder="City or region"
            value={row.location || ""}
            onChange={(event) => update(index, { location: event.target.value })}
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
      ))}
      <Button type="button" variant="secondary" size="sm" onClick={() => onChange([...value, emptyRow()])}>
        <Plus size={16} />
        Add country
      </Button>
    </div>
  );
}
