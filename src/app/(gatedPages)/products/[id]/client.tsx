"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Edit, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader, PageHeader, StatCard } from "@/components/shared";
import { useProductDetail, useUpdateProduct } from "@/hooks";
import { formatCurrency, formatDate } from "@/utils/formatters";

export default function ProductDetailClient({ id }: { id: string }) {
  const { data: product, isLoading } = useProductDetail(id);
  const updateProduct = useUpdateProduct();
  const [selectedImg, setSelectedImg] = useState(0);

  if (isLoading) return <Loader label="Loading product details..." />;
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
          { label: "Ecommerce", href: "/dashboard" },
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

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="variants">Variants</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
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
          <Card>
            <CardHeader>
              <CardTitle>Available Colors &amp; Sizes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <strong>Colors:</strong>{" "}
                {product.color.length > 0 ? product.color.join(", ") : "None specified"}
              </p>
              <p>
                <strong>Sizes:</strong>{" "}
                {product.size.length > 0 ? product.size.join(", ") : "One Size"}
              </p>
              <p>
                <strong>Dimensions:</strong> {product.dimensions || "Standard"}
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Inventory &amp; Fulfilment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong>Available Quantity:</strong> {product.quantity} units
              </p>
              <p>
                <strong>Units Sold:</strong> {product.sold} units
              </p>
              <p>
                <strong>Handcrafted:</strong> {product.isHandcrafted ? "Yes" : "No"}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

