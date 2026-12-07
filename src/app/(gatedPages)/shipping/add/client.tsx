"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Clock, Globe2, MapPin, Plus, Trash2, X } from "lucide-react";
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
import { CustomSelect } from "@/components/ui/custom-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader, StatCard } from "@/components/shared";
import {
  useCreateDeliveryZone,
  useDeleteDeliveryZone,
  useDeliveryZones,
  useUpdateDeliveryZone,
} from "@/hooks";
import { formatCurrency } from "@/utils/formatters";
import type { DeliveryFeeZone, DeliveryStateFee } from "@/types";

const NEW_COUNTRY_OPTION = "__new__";

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

function toTitleCase(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function mergeStates(
  existing: DeliveryStateFee[],
  incoming: DeliveryStateFee[],
): DeliveryStateFee[] {
  const map = new Map<string, DeliveryStateFee>();
  for (const item of [...existing, ...incoming]) {
    const key = normalizeKey(item.state);
    if (!key) continue;
    map.set(key, {
      state: key,
      fee: Math.max(0, Number(item.fee) || 0),
      estimatedDays: item.estimatedDays?.trim() || "2-5 business days",
    });
  }
  return Array.from(map.values());
}

export default function AddShippingClient() {
  const { data: rawZones = [], isLoading } = useDeliveryZones();
  const createZone = useCreateDeliveryZone();
  const updateZone = useUpdateDeliveryZone();
  const deleteZone = useDeleteDeliveryZone();

  const zones = useMemo<DeliveryFeeZone[]>(() => {
    const byCountry = new Map<string, DeliveryFeeZone>();
    for (const zone of rawZones) {
      const key = normalizeKey(zone.country);
      if (!key) continue;
      const existing = byCountry.get(key);
      if (!existing) {
        byCountry.set(key, {
          ...zone,
          country: key,
          states: mergeStates([], zone.states || []),
        });
      } else {
        existing.states = mergeStates(existing.states, zone.states || []);
      }
    }
    return Array.from(byCountry.values());
  }, [rawZones]);

  const [selectedCountryOption, setSelectedCountryOption] =
    useState<string>(NEW_COUNTRY_OPTION);
  const [newCountry, setNewCountry] = useState("");
  const [states, setStates] = useState<DeliveryStateFee[]>([
    { state: "", fee: 4000, estimatedDays: "2-5 business days" },
  ]);

  useEffect(() => {
    if (
      selectedCountryOption !== NEW_COUNTRY_OPTION &&
      !zones.some((z) => z.country === selectedCountryOption)
    ) {
      setSelectedCountryOption(
        zones[0] ? zones[0].country : NEW_COUNTRY_OPTION,
      );
    }
  }, [zones, selectedCountryOption]);

  const resolvedCountry =
    selectedCountryOption === NEW_COUNTRY_OPTION
      ? normalizeKey(newCountry)
      : selectedCountryOption;

  const matchedExistingZone = useMemo(
    () => zones.find((z) => z.country === resolvedCountry),
    [zones, resolvedCountry],
  );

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
    if (!resolvedCountry || cleaned.length === 0) return;

    if (matchedExistingZone) {
      const combinedStates = mergeStates(matchedExistingZone.states, cleaned);
      await updateZone.mutateAsync({
        id: matchedExistingZone._id,
        payload: { country: matchedExistingZone.country, states: combinedStates },
      });
    } else {
      await createZone.mutateAsync({ country: resolvedCountry, states: cleaned });
      setSelectedCountryOption(resolvedCountry);
      setNewCountry("");
    }

    setStates([{ state: "", fee: 0, estimatedDays: "2-5 business days" }]);
  };

  const handleRemoveExistingState = async (
    zone: DeliveryFeeZone,
    stateToRemove: string,
  ) => {
    const remaining = zone.states.filter(
      (s) => normalizeKey(s.state) !== normalizeKey(stateToRemove),
    );
    if (remaining.length === 0) {
      await deleteZone.mutateAsync(zone._id);
      return;
    }
    await updateZone.mutateAsync({
      id: zone._id,
      payload: { country: zone.country, states: remaining },
    });
  };

  const countrySelectOptions = useMemo(
    () => [
      ...zones.map((z) => ({
        value: z.country,
        label: `${toTitleCase(z.country)} (${z.states.length} ${
          z.states.length === 1 ? "region" : "regions"
        })`,
      })),
      { value: NEW_COUNTRY_OPTION, label: "+ Add a new country" },
    ],
    [zones],
  );

  const isSaving = createZone.isPending || updateZone.isPending;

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
              {matchedExistingZone
                ? `Add State to ${toTitleCase(matchedExistingZone.country)}`
                : "Create Delivery Fee Zone"}
            </CardTitle>
            <CardDescription>
              Select an existing country to add more states, or add a new country. Rates are stored in NGN (₦).
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              {zones.length > 0 ? (
                <div className="space-y-1.5">
                  <Label htmlFor="country-select">Country</Label>
                  <CustomSelect
                    id="country-select"
                    value={selectedCountryOption}
                    onValueChange={(val) => {
                      setSelectedCountryOption(val);
                      if (val !== NEW_COUNTRY_OPTION) {
                        setNewCountry("");
                      }
                    }}
                    options={countrySelectOptions}
                    placeholder="Select country or add new"
                  />
                </div>
              ) : null}

              {selectedCountryOption === NEW_COUNTRY_OPTION || zones.length === 0 ? (
                <div className="space-y-1.5">
                  <Label htmlFor="country">
                    {zones.length > 0 ? "New Country Name" : "Country"}
                  </Label>
                  <Input
                    id="country"
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    placeholder="e.g. Nigeria, United Kingdom"
                    required
                  />
                </div>
              ) : null}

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
                        required
                      />
                      <Input
                        className="col-span-3 bg-background"
                        type="number"
                        min={0}
                        placeholder="Fee (₦)"
                        value={row.fee}
                        onChange={(e) => updateRow(idx, { fee: Number(e.target.value) })}
                        required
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

              <Button type="submit" className="w-full" disabled={isSaving}>
                {isSaving
                  ? "Saving Zone..."
                  : matchedExistingZone
                    ? `Add State(s) to ${toTitleCase(matchedExistingZone.country)}`
                    : "Save Delivery Zone"}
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
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        onClick={() => {
                          setSelectedCountryOption(zone.country);
                          setNewCountry("");
                          setStates([
                            { state: "", fee: 4000, estimatedDays: "2-5 business days" },
                          ]);
                        }}
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Add State
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteZone.mutate(zone._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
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
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="font-semibold text-foreground">
                            {formatCurrency(st.fee)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${st.state}`}
                            onClick={() => handleRemoveExistingState(zone, st.state)}
                            className="rounded p-0.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
