"use client";

import React, { useMemo, useState } from "react";
import { Clock, Globe2, MapPin, Plus, Trash2 } from "lucide-react";
import { FormPageSkeleton } from "@/components/Skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader, StatCard } from "@/components/shared";
import {
  useCreateDeliveryZone,
  useDeleteDeliveryZone,
  useDeliveryZones,
} from "@/hooks";
import { formatCurrency } from "@/utils/formatters";
import type { DeliveryStateFee } from "@/types";

export default function AddShippingClient() {
  const { data: zones = [], isLoading } = useDeliveryZones();
  const createZone = useCreateDeliveryZone();
  const deleteZone = useDeleteDeliveryZone();

  const [country, setCountry] = useState("nigeria");
  const [states, setStates] = useState<DeliveryStateFee[]>([
    { state: "lagos island", fee: 4000, estimatedDays: "1-2 business days" },
  ]);

  const metrics = useMemo(() => {
    const allFees = zones.flatMap((z) => z.states.map((s) => Number(s.fee || 0)));
    return {
      countries: zones.length,
      regions: allFees.length,
      minFee: allFees.length > 0 ? Math.min(...allFees) : 0,
      maxFee: allFees.length > 0 ? Math.max(...allFees) : 0,
    };
  }, [zones]);

  const addStateRow = () => {
    setStates((prev) => [
      ...prev,
      { state: "", fee: 5000, estimatedDays: "2-4 business days" },
    ]);
  };

  const updateRow = (idx: number, patch: Partial<DeliveryStateFee>) => {
    setStates((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    );
  };

  const removeRow = (idx: number) => {
    setStates((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = states.filter((s) => s.state.trim() !== "");
    if (!country.trim() || cleaned.length === 0) return;
    await createZone.mutateAsync({ country: country.trim(), states: cleaned });
    setCountry("");
    setStates([{ state: "", fee: 0, estimatedDays: "2-5 business days" }]);
  };

  if (isLoading) return <FormPageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Zones & Rates"
        description="Configure Nigerian state delivery rates and international DHL/FedEx shipping zones."
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Dispatch", href: "/shipments" },
          { label: "Delivery Zones" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Configured Countries" value={metrics.countries} />
        <StatCard label="Total State / Region Rates" value={metrics.regions} />
        <StatCard label="Lowest Shipping Rate" value={formatCurrency(metrics.minFee)} />
        <StatCard label="Highest Shipping Rate" value={formatCurrency(metrics.maxFee)} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-6">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Globe2 className="h-4 w-4 text-brand-gold" />
              Create Delivery Fee Zone
            </CardTitle>
            <CardDescription>
              Rates are stored in NGN (₦) and applied automatically at storefront checkout.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Nigeria, United Kingdom"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>States / Regions</Label>
                  <Button type="button" size="sm" variant="outline" onClick={addStateRow}>
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add State
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {states.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2 rounded-xl border bg-muted/20 p-2.5"
                    >
                      <Input
                        className="col-span-5 bg-background"
                        placeholder="State (e.g. Lagos)"
                        value={row.state}
                        onChange={(e) => updateRow(idx, { state: e.target.value })}
                      />
                      <Input
                        className="col-span-3 bg-background"
                        type="number"
                        placeholder="Fee (₦)"
                        value={row.fee}
                        onChange={(e) => updateRow(idx, { fee: Number(e.target.value) })}
                      />
                      <Input
                        className="col-span-3 bg-background"
                        placeholder="ETA"
                        value={row.estimatedDays}
                        onChange={(e) =>
                          updateRow(idx, { estimatedDays: e.target.value })
                        }
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="col-span-1"
                        onClick={() => removeRow(idx)}
                        disabled={states.length === 1}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={createZone.isPending}>
                {createZone.isPending ? "Saving Zone..." : "Save Delivery Zone"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4 text-brand-gold" />
              Active Delivery Zones ({zones.length})
            </CardTitle>
            <CardDescription>
              Live regional pricing pulled into user checkout
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            {zones.length === 0 ? (
              <EmptyState
                title="No shipping zones configured"
                description="Create your first country and state rate schedule on the left."
              />
            ) : (
              zones.map((zone) => (
                <div
                  key={zone._id}
                  className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif text-base font-bold capitalize">
                        {zone.country}
                      </h4>
                      <Badge variant="secondary" className="rounded-full text-[10px]">
                        {zone.states.length}{" "}
                        {zone.states.length === 1 ? "region" : "regions"}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteZone.mutate(zone._id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    {zone.states.map((st, idx) => (
                      <div
                        key={`${st.state}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-xl border bg-muted/25 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium capitalize text-foreground">
                            {st.state}
                          </p>
                          {st.estimatedDays ? (
                            <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Clock className="h-2.5 w-2.5" />
                              {st.estimatedDays}
                            </p>
                          ) : null}
                        </div>
                        <span className="shrink-0 font-semibold text-foreground">
                          {formatCurrency(st.fee)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
