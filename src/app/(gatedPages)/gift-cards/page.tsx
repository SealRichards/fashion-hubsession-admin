"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { EmptyState, Loader, PageHeader, StatusBadge } from "@/components/shared";
import { useDeleteGiftCard, useGiftCards, useUpdateGiftCard } from "@/hooks";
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
  const updateCard = useUpdateGiftCard();
  const deleteCard = useDeleteGiftCard();

  if (isLoading) return <Loader label="Loading gift cards..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gift Cards"
        description="Manage Fashion Hubsession digital and physical luxury gift cards."
        breadcrumbs={[{ label: "Payments & Store", href: "/dashboard" }, { label: "Gift Cards" }]}
      />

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

