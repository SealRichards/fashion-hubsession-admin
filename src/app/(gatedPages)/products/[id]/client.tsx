"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useState } from "react";
import Link from "next/link";
import { Boxes, Edit, Layers, PackageCheck, Palette, Plus, Ruler } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { PageHeader, StatCard } from "@/components/shared";
import { useProductDetail, useUpdateProduct } from "@/hooks";
import { formatCurrency, formatDate } from "@/utils/formatters";

export default function ProductDetailClient({ id }: { id: string }) {
  const { data: product, isLoading } = useProductDetail(id);
  const updateProduct = useUpdateProduct();
  const [selectedImg, setSelectedImg] = useState(0);

  if (isLoading) return <TablePageSkeleton />;
  if (!product) return null;

  const images =
    product.attachments && product.attachments.length > 0
      ? product.attachments
      : ["https://placehold.co/600x600/0B0B0B/C6A15B?text=Fashion+Hubsession"];

  const toggleActive = async (checked: boolean) => {
    const fd = new FormData();
    fd.append("isActive", String(checked));
    await updateProduct.mutateAsync({ id: product._id, formData: fd });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.productName}
        description={`${product.productType} · ${product.material || "Handcrafted"} · ${
          product.collectionName || "FH Signatures"
        }`}
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Products", href: "/products" },
          { label: product.productName },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium">
              <Switch
                checked={product.isActive}
                onCheckedChange={toggleActive}
                disabled={updateProduct.isPending}
              />
              <span>{product.isActive ? "Active" : "Draft"}</span>
            </div>
            <Button asChild variant="outline">
              <Link href={`/products/${product._id}/edit`} className="gap-1.5">
                <Edit className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Button asChild>
              <Link href="/products/add" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Add Product
              </Link>
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList>
          <TabsTrigger value="overview">
            <Layers className="h-3.5 w-3.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="variants">
            <Palette className="h-3.5 w-3.5" />
            Variants ({product.color.length + product.size.length})
          </TabsTrigger>
          <TabsTrigger value="inventory">
            <Boxes className="h-3.5 w-3.5" />
            Inventory &amp; Fulfilment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Gallery */}
            <Card className="lg:col-span-5">
              <CardContent className="p-4 space-y-3">
                <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
                  <Badge className="absolute left-3 top-3" variant="gold">
                    PRIMARY
                  </Badge>
                  <img
                    src={images[selectedImg] || images[0]}
                    alt={product.productName}
                    className="h-full w-full object-cover"
                  />
                </div>
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.map((img, idx) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setSelectedImg(idx)}
                        className={`aspect-square overflow-hidden rounded-lg border-2 ${
                          selectedImg === idx ? "border-brand-gold" : "border-transparent"
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stock KPIs + Variant Lineup */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                  label="TOTAL STOCK"
                  value={product.quantity}
                  subtext="Available units"
                />
                <StatCard
                  label="UNIT PRICE"
                  value={formatCurrency(product.price)}
                  subtext="Retail NGN"
                />
                <StatCard
                  label="TOTAL SOLD"
                  value={product.sold}
                  subtext="Completed units"
                />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Color &amp; Size Lineup</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(product.color.length > 0 ? product.color : ["Signature Finish"]).map(
                    (col) => (
                      <div
                        key={col}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">{col}</p>
                          <p className="text-xs text-muted-foreground">
                            SKU: {product.sku || `FH-${product._id.slice(-5).toUpperCase()}`} ·
                            Sizes: {product.size.join(", ") || "Standard"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold">
                            {formatCurrency(product.price)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Stock: {product.quantity}
                          </p>
                        </div>
                      </div>
                    ),
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Product Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>{product.description}</p>
                  {product.careInstructions && (
                    <p>
                      <strong className="text-foreground">Care:</strong>{" "}
                      {product.careInstructions}
                    </p>
                  )}
                  <p className="text-xs">
                    Created {formatDate(product.createdAt)} · Updated{" "}
                    {formatDate(product.updatedAt)}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="variants">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                <Palette className="h-4 w-4 text-brand-gold" />
                <CardTitle>Color Finishes ({product.color.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {product.color.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5">
                    {product.color.map((clr) => (
                      <div
                        key={clr}
                        className="inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3.5 py-1.5 text-xs font-medium"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: clr.toLowerCase() }}
                        />
                        <span className="capitalize">{clr}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No colors specified.</p>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                <Ruler className="h-4 w-4 text-brand-gold" />
                <CardTitle>Sizes &amp; Dimensions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Available Sizes ({product.size.length})
                  </p>
                  {product.size.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {product.size.map((sz) => (
                        <span
                          key={sz}
                          className="inline-flex min-w-10 items-center justify-center rounded-xl border bg-background px-3 py-1.5 text-xs font-semibold shadow-sm"
                        >
                          {sz}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">One Size</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 border-t pt-4 text-xs">
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-muted-foreground">Dimensions</p>
                    <p className="mt-1 font-semibold text-foreground">
                      {product.dimensions || "Standard"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-muted-foreground">Material</p>
                    <p className="mt-1 font-semibold text-foreground">
                      {product.material || "Handcrafted"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inventory">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                label="AVAILABLE STOCK"
                value={`${product.quantity} units`}
                subtext={
                  product.quantity <= 0
                    ? "Out of stock"
                    : product.quantity < 5
                      ? "Low stock (< 5)"
                      : "Healthy stock"
                }
              />
              <StatCard
                label="TOTAL UNITS SOLD"
                value={`${product.sold} units`}
                subtext="Lifetime completed orders"
              />
              <StatCard
                label="STORE AVAILABILITY"
                value={
                  product.availabilityStatus === "pre_order"
                    ? "Pre-Order Only"
                    : "Available in Store"
                }
                subtext={product.collectionName || product.productType}
              />
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                <PackageCheck className="h-4 w-4 text-brand-gold" />
                <CardTitle>Fulfilment Specifications</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-4">
                <div className="rounded-xl border p-3.5">
                  <p className="text-xs text-muted-foreground">SKU Code</p>
                  <p className="mt-1 font-mono font-semibold">
                    {product.sku || `FH-${product._id.slice(-5).toUpperCase()}`}
                  </p>
                </div>
                <div className="rounded-xl border p-3.5">
                  <p className="text-xs text-muted-foreground">Handcrafted Piece</p>
                  <p className="mt-1 font-semibold">
                    {product.isHandcrafted ? "Yes · Artisan Studio" : "Standard"}
                  </p>
                </div>
                <div className="rounded-xl border p-3.5">
                  <p className="text-xs text-muted-foreground">Worldwide Shipping</p>
                  <p className="mt-1 font-semibold">
                    {product.shipping !== false ? "Enabled" : "Local Pickup"}
                  </p>
                </div>
                <div className="rounded-xl border p-3.5">
                  <p className="text-xs text-muted-foreground">Featured / New Arrival</p>
                  <p className="mt-1 font-semibold">
                    {product.isFeatured ? "Featured" : "Standard"}
                    {product.isNewArrival ? " · New Arrival" : ""}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

