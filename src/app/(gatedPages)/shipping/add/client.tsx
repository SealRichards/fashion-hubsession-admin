"use client";

import { FormPageSkeleton } from "@/components/Skeletons";
import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared";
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
        title="Add Shipping Zone"
        description="Configure Nigerian state delivery rates and international DHL/FedEx shipping zones."
        breadcrumbs={[
          { label: "Store Hone", href: "/dashboard" },
          { label: "Shipping", href: "/shipments" },
          { label: "Add Shipping" },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Create Delivery Fee Zone</CardTitle>
            <CardDescription>
              Rates are stored in NGN (₦) and applied automatically at checkout.
            </CardDescription>
          </CardHeader>
          <CardContent>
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

                {states.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <Input
                      className="col-span-5"
                      placeholder="State (e.g. Lagos)"
                      value={row.state}
                      onChange={(e) => updateRow(idx, { state: e.target.value })}
                    />
                    <Input
                      className="col-span-3"
                      type="number"
                      placeholder="Fee (₦)"
                      value={row.fee}
                      onChange={(e) => updateRow(idx, { fee: Number(e.target.value) })}
                    />
                    <Input
                      className="col-span-3"
                      placeholder="ETA"
                      value={row.estimatedDays}
                      onChange={(e) => updateRow(idx, { estimatedDays: e.target.value })}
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

              <Button type="submit" className="w-full" disabled={createZone.isPending}>
                {createZone.isPending ? "Saving..." : "Save Shipping Zone"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Active Shipping Zones ({zones.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {zones.map((zone) => (
              <div key={zone._id} className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold capitalize">{zone.country}</h4>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteZone.mutate(zone._id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                  {zone.states.map((st, idx) => (
                    <div
                      key={`${st.state}-${idx}`}
                      className="flex items-center justify-between rounded bg-muted/40 px-2.5 py-1.5"
                    >
                      <span className="capitalize">{st.state}</span>
                      <span className="font-semibold">{formatCurrency(st.fee)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

