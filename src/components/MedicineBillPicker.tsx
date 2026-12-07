import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pill, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { offlineFetch } from "@/lib/offlineQuery";
import { medicineCharge, type MedicineLine, type MedicineProduct } from "@/lib/medicineBilling";

export function MedicineBillPicker({ items, onChange }: {
  items: MedicineLine[];
  onChange: (items: MedicineLine[]) => void;
}) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const { data: products = [], isLoading: loading, isError: loadFailed } = useQuery({
    queryKey: ["medicines", "billing-catalog"],
    queryFn: async () => {
      const rows = await offlineFetch<MedicineProduct>("medicines", async () => {
        const { data, error } = await supabase.from("medicines" as any).select("*").order("name");
        if (error) throw error;
        return (data || []) as unknown as MedicineProduct[];
      });
      return rows.filter(product =>
        product.name?.trim() && product.rate != null && Number.isFinite(Number(product.rate)) && Number(product.rate) >= 0);
    },
  });

  const search = query.trim().toLocaleLowerCase();
  const matches = search
    ? products.filter(product => product.name.toLocaleLowerCase().includes(search)).slice(0, 8)
    : [];

  function addProduct(product: MedicineProduct) {
    const rate = Number(product.rate);
    const existing = items.findIndex(item => item.name === product.name && item.rate === rate);
    onChange(existing < 0
      ? [...items, { name: product.name, rate, quantity: 1 }]
      : items.map((item, index) => index === existing ? { ...item, quantity: item.quantity + 1 } : item));
    setQuery("");
  }

  return (
    <section className="space-y-2 rounded-lg border p-3">
      <Label htmlFor={inputId} className="flex items-center gap-2">
        <Pill className="h-4 w-4" /> Add Medicine
      </Label>
      <Input id={inputId} type="search" placeholder="Search Medicine Master by name" value={query}
        onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (matches.length === 1) addProduct(matches[0]);
        }}
        autoComplete="off" />
      {loading && <p className="text-xs text-muted-foreground" role="status">Loading medicines…</p>}
      {loadFailed && <p className="text-xs text-destructive" role="status">Medicine Master could not be loaded.</p>}
      {!loading && !loadFailed && products.length === 0 && (
        <p className="text-xs text-muted-foreground">Save medicine names and rates in Medicine Master to use them here.</p>
      )}
      {search && !loading && !loadFailed && products.length > 0 && matches.length === 0 && (
        <p className="text-xs text-muted-foreground" role="status">No matching medicines.</p>
      )}
      {matches.length > 0 && (
        <ul className="max-h-40 overflow-auto rounded-md border">
          {matches.map(product => (
            <li key={product.id}>
              <Button type="button" variant="ghost" className="h-auto w-full justify-between gap-2 text-left"
                onClick={() => addProduct(product)}>
                <span className="min-w-0 flex-1 break-words whitespace-normal">{product.name}</span>
                <span>₹{Number(product.rate).toLocaleString("en-IN")}</span>
                <Plus className="h-4 w-4 shrink-0" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && (
        <ul className="max-h-48 divide-y overflow-auto">
          {items.map((item, index) => (
            <li key={index} className="flex items-center gap-2 py-2">
              <div className="min-w-0 flex-1 break-words text-sm">
                {item.name}
                <small className="block text-muted-foreground">₹{item.rate.toLocaleString("en-IN")} each</small>
              </div>
              <Input type="number" min={1} step={1} required className="h-8 w-16" aria-label={`Quantity for ${item.name}`}
                value={Number.isNaN(item.quantity) ? "" : item.quantity}
                onChange={event => {
                  const quantity = event.target.valueAsNumber;
                  onChange(items.map((line, i) => i === index ? { ...line, quantity } : line));
                }} />
              <span className="shrink-0 text-sm">
                {Number.isSafeInteger(item.quantity) && item.quantity > 0 ? `₹${medicineCharge(item).toLocaleString("en-IN")}` : "—"}
              </span>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0"
                aria-label={`Remove ${item.name}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
