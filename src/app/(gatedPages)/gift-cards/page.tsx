"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSelect } from "@/components/ui/custom-select";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared";
import {
  useCreateGiftCardTier,
  useDeleteGiftCard,
  useDeleteGiftCardTier,
  useGiftCards,
  useGiftCardTiers,
  useUpdateGiftCard,
} from "@/hooks";
import { formatCurrency, formatDate } from "@/utils/formatters";
import type { GiftCardStatus } from "@/types";

const STATUSES: GiftCardStatus[] = [
  "pending",
  "active",
  "redeemed",
  "expired",
  "cancelled",
];

export default function GiftCardsAdminPage() {
  const { data: cards = [], isLoading } = useGiftCards();
  const { data: tiers = [] } = useGiftCardTiers();
  const updateCard = useUpdateGiftCard();
  const deleteCard = useDeleteGiftCard();
  const createTier = useCreateGiftCardTier();
  const deleteTier = useDeleteGiftCardTier();
  const [tierAmount, setTierAmount] = useState("");
  const [tierLabel, setTierLabel] = useState("");

  const handleCreateTier = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(tierAmount);
    if (!numeric || numeric < 1000) return;
    await createTier.mutateAsync({ amount: numeric, label: tierLabel.trim() });
    setTierAmount("");
    setTierLabel("");
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gift Cards"
        description="Configure dynamic gift card amounts and manage issued Fashion Hubsession gift cards."
        breadcrumbs={[{ label: "Treasury & Storefront", href: "/dashboard" }, { label: "Gift Cards" }]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Dynamic Gift Card Amounts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleCreateTier} className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="tierAmount">Amount (NGN, min 1,000)</Label>
              <Input
                id="tierAmount"
                type="number"
                min={1000}
                placeholder="50000"
                value={tierAmount}
                onChange={(e) => setTierAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tierLabel">Tier Label (Optional)</Label>
              <Input
                id="tierLabel"
                placeholder="e.g. Gold Tier"
                value={tierLabel}
                onChange={(e) => setTierLabel(e.target.value)}
              />
            </div>
            <Button type="submit" className="gap-2" disabled={createTier.isPending || Number(tierAmount) < 1000}>
              <Plus className="h-4 w-4" />
              {createTier.isPending ? "Adding..." : "Add Amount"}
            </Button>
          </form>

          {tiers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tiers.map((tier) => (
                <div
                  key={tier._id}
                  className="inline-flex items-center gap-2 rounded-full border bg-muted/30 px-3 py-1.5 text-xs font-medium"
                >
                  <span>{formatCurrency(tier.amount)}</span>
                  {tier.label && <span className="text-muted-foreground">({tier.label})</span>}
                  <button
                    type="button"
                    aria-label={`Remove ${tier.amount}`}
                    onClick={() => deleteTier.mutate(tier._id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No custom amounts created yet. Add amounts above to display them on the storefront.
            </p>
          )}
        </CardContent>
      </Card>

      {cards.length === 0 ? (
        <EmptyState
          title="No gift cards issued yet"
          description="Gift cards purchased on the storefront will appear here."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Recipient</th>
                  <th className="px-4 py-3 font-medium">Sender</th>
                  <th className="px-4 py-3 font-medium">Balance / Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Issued</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {cards.map((card) => (
                  <tr key={card._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs font-bold">{card.code}</td>
                    <td className="px-4 py-3 capitalize text-xs">{card.cardType}</td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium">{card.recipientName}</p>
                      <p className="text-muted-foreground">{card.recipientEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium">{card.senderName}</p>
                      <p className="text-muted-foreground">{card.senderEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(card.balance, card.currency)} /{" "}
                      <span className="text-xs text-muted-foreground">
                        {formatCurrency(card.amount, card.currency)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={card.status} />
                        <div className="w-32">
                          <CustomSelect
                            value={card.status}
                            onValueChange={(val) =>
                              updateCard.mutate({
                                id: card._id,
                                status: val as GiftCardStatus,
                                paymentStatus:
                                  val === "active" ? "completed" : undefined,
                              })
                            }
                            className="h-8 text-xs"
                            options={STATUSES.map((s) => ({
                              value: s,
                              label: s,
                            }))}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(card.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteCard.mutate(card._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

