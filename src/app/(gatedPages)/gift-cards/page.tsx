"use client";

import React, { useMemo, useState } from "react";
import { Gift, Plus, Sparkles, Trash2 } from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSelect } from "@/components/ui/custom-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatCard,
  StatusBadge,
} from "@/components/shared";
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

type TierTheme = {
  bg: string;
  text: string;
  subtext: string;
  badge: string;
  accent: string;
};

const TIER_THEMES: TierTheme[] = [
  {
    bg: "bg-gradient-to-br from-[#4A2C1D] via-[#6E442D] to-[#2B1810] border-[#D89B74]/40",
    text: "text-[#FFF5EC]",
    subtext: "text-[#F3D5B5]/75",
    badge: "border-[#F3D5B5]/35 bg-[#F3D5B5]/10 text-[#F3D5B5]",
    accent: "text-[#F3D5B5]",
  },
  {
    bg: "bg-gradient-to-br from-[#111111] via-[#1E1A16] to-[#2D2418] border-brand-gold/45",
    text: "text-brand-ivory",
    subtext: "text-white/65",
    badge: "border-brand-gold/40 bg-brand-gold/15 text-brand-gold",
    accent: "text-brand-gold",
  },
  {
    bg: "bg-gradient-to-br from-[#2B313D] via-[#40495B] to-[#1B1F27] border-slate-300/35",
    text: "text-slate-50",
    subtext: "text-slate-200/70",
    badge: "border-slate-200/35 bg-white/10 text-slate-100",
    accent: "text-slate-200",
  },
  {
    bg: "bg-gradient-to-br from-[#0F3126] via-[#194A39] to-[#091F18] border-emerald-300/30",
    text: "text-emerald-50",
    subtext: "text-emerald-100/70",
    badge: "border-[#D8B878]/40 bg-[#D8B878]/15 text-[#D8B878]",
    accent: "text-[#D8B878]",
  },
  {
    bg: "bg-gradient-to-br from-[#45121B] via-[#681D2B] to-[#26080E] border-rose-300/35",
    text: "text-rose-50",
    subtext: "text-rose-100/70",
    badge: "border-rose-200/35 bg-rose-200/10 text-rose-100",
    accent: "text-[#F2C6B6]",
  },
  {
    bg: "bg-gradient-to-br from-[#1C2A44] via-[#283C61] to-[#111A2B] border-sky-300/30",
    text: "text-sky-50",
    subtext: "text-sky-100/70",
    badge: "border-sky-200/35 bg-sky-200/10 text-sky-100",
    accent: "text-sky-200",
  },
];

function getGiftCardTierTheme(label: string, index: number): TierTheme {
  const normalized = label.toLowerCase();
  if (normalized.includes("bronze") || normalized.includes("copper")) {
    return TIER_THEMES[0]!;
  }
  if (normalized.includes("gold") || normalized.includes("obsidian")) {
    return TIER_THEMES[1]!;
  }
  if (normalized.includes("silver") || normalized.includes("platinum")) {
    return TIER_THEMES[2]!;
  }
  if (normalized.includes("emerald") || normalized.includes("vip")) {
    return TIER_THEMES[3]!;
  }
  if (normalized.includes("velvet") || normalized.includes("ruby") || normalized.includes("rose")) {
    return TIER_THEMES[4]!;
  }
  if (normalized.includes("royal") || normalized.includes("sapphire")) {
    return TIER_THEMES[5]!;
  }
  return TIER_THEMES[index % TIER_THEMES.length]!;
}

type CardFilter = "all" | "active" | "pending" | "redeemed";

export default function GiftCardsAdminPage() {
  const { data: cards = [], isLoading } = useGiftCards();
  const { data: tiers = [] } = useGiftCardTiers();
  const updateCard = useUpdateGiftCard();
  const deleteCard = useDeleteGiftCard();
  const createTier = useCreateGiftCardTier();
  const deleteTier = useDeleteGiftCardTier();

  const [tierAmount, setTierAmount] = useState("");
  const [tierLabel, setTierLabel] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CardFilter>("all");

  const stats = useMemo(() => {
    const activeCards = cards.filter((c) => c.status === "active");
    const pendingCards = cards.filter((c) => c.status === "pending");
    const redeemedCards = cards.filter((c) => c.status === "redeemed");
    const outstandingBalance = activeCards.reduce(
      (sum, c) => sum + Number(c.balance || 0),
      0,
    );
    const totalFaceValue = cards.reduce(
      (sum, c) => sum + Number(c.amount || 0),
      0,
    );

    return {
      total: cards.length,
      activeCount: activeCards.length,
      pendingCount: pendingCards.length,
      redeemedCount: redeemedCards.length,
      outstandingBalance,
      totalFaceValue,
    };
  }, [cards]);

  const filtered = useMemo(() => {
    return cards.filter((card) => {
      const matchesTab =
        statusFilter === "all" || card.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        card.code.toLowerCase().includes(q) ||
        card.recipientName.toLowerCase().includes(q) ||
        card.recipientEmail.toLowerCase().includes(q) ||
        card.senderName.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [cards, search, statusFilter]);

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
        title="Gift Cards & Storefront Tiers"
        description="Configure dynamic gift card amounts and manage issued Fashion Hubsession e-gift cards."
        breadcrumbs={[
          { label: "Treasury & Storefront", href: "/dashboard" },
          { label: "Gift Cards" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Issued Gift Cards" value={stats.total} />
        <StatCard label="Active Cards" value={stats.activeCount} />
        <StatCard
          label="Active Credit Balance"
          value={formatCurrency(stats.outstandingBalance)}
        />
        <StatCard
          label="Total Issued Value"
          value={formatCurrency(stats.totalFaceValue)}
        />
      </div>

      {/* Dynamic Tiers Card */}
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-brand-gold" />
            Dynamic Gift Card Amounts
          </CardTitle>
          <CardDescription>
            Custom denominations displayed directly on the storefront Gift Cards page
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <form
            onSubmit={handleCreateTier}
            className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3"
          >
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
            <Button
              type="submit"
              className="gap-2"
              disabled={createTier.isPending || Number(tierAmount) < 1000}
            >
              <Plus className="h-4 w-4" />
              {createTier.isPending ? "Adding..." : "Add Amount"}
            </Button>
          </form>

          {tiers.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {tiers.map((tier, idx) => {
                const theme = getGiftCardTierTheme(tier.label || "", idx);
                return (
                  <div
                    key={tier._id}
                    className={`group relative flex aspect-[1.65/1] flex-col justify-between overflow-hidden rounded-2xl border p-4 shadow-md transition-all hover:-translate-y-0.5 hover:shadow-xl ${theme.bg} ${theme.text}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${theme.badge}`}
                      >
                        <Gift className="h-2.5 w-2.5" />
                        {tier.label || `Tier ${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${tier.amount}`}
                        onClick={() => deleteTier.mutate(tier._id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/25 text-white/75 opacity-90 transition hover:bg-rose-500/80 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div>
                      <p className={`text-[10px] uppercase tracking-[0.2em] ${theme.subtext}`}>
                        Fashion Hubsession E-Gift
                      </p>
                      <p className={`mt-0.5 font-serif text-2xl font-bold ${theme.accent}`}>
                        {formatCurrency(tier.amount)}
                      </p>
                    </div>

                    <div className={`flex items-center justify-between border-t border-white/15 pt-2 text-[10px] ${theme.subtext}`}>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Active on Storefront
                      </span>
                      <span className="font-mono opacity-80">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No custom amounts created yet. Add amounts above to display them on the storefront.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as CardFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
            <TabsTrigger value="active">Active ({stats.activeCount})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({stats.pendingCount})</TabsTrigger>
            <TabsTrigger value="redeemed">Redeemed ({stats.redeemedCount})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:max-w-xs">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search code, recipient or sender..."
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No gift cards match this filter"
          description="Gift cards purchased on the storefront will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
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
                {filtered.map((card) => (
                  <tr key={card._id} className="transition hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
                        <Gift className="h-3.5 w-3.5 text-brand-gold" />
                        {card.code}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-xs">
                      {card.cardType}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-foreground">
                        {card.recipientName}
                      </p>
                      <p className="text-muted-foreground">{card.recipientEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-foreground">{card.senderName}</p>
                      <p className="text-muted-foreground">{card.senderEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      {formatCurrency(card.balance, card.currency)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        / {formatCurrency(card.amount, card.currency)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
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
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDate(card.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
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
