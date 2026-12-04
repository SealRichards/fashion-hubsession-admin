"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Edit, Eye, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  ConfirmDialog,
  EmptyState,
  Loader,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  ViewModeToggle,
} from "@/components/shared";
import { useAdminProducts, useDeleteProduct } from "@/hooks";
import { formatCurrency, getStockLevel } from "@/utils/formatters";
import type { Product, ViewMode } from "@/types";

export default function ProductsClient() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const { data: products = [], isLoading } = useAdminProducts(typeFilter);
  const deleteProduct = useDeleteProduct();

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.productName.toLowerCase().includes(search.toLowerCase()) ||
        (p.sku || "").toLowerCase().includes(search.toLowerCase()) ||
        (p.material || "").toLowerCase().includes(search.toLowerCase());

      const stock = getStockLevel(p.quantity);
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" && (stock.label === "Low" || stock.label === "Out")) ||
        (stockFilter === "high" && (stock.label === "High" || stock.label === "Medium"));

      return matchesSearch && matchesStock;
    });
  }, [products, search, stockFilter]);

  if (isLoading) return <Loader label="Loading product catalog..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Browse, filter, and manage your Fashion Hubsession handcrafted catalog."
        breadcrumbs={[
          { label: "Ecommerce", href: "/dashboard" },
          { label: "Products" },
        ]}
        actions={
          <>
            <ViewModeToggle mode={viewMode} onChange={setViewMode} />
            <Button asChild>
              <Link href="/products/add" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Add Product
              </Link>
            </Button>
          </>
        }
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search products, SKU, or material..."
      >
        <div className="w-44">
          <CustomSelect
            value={typeFilter}
            onValueChange={setTypeFilter}
            options={[
              { value: "all", label: "All Categories" },
              { value: "bags", label: "Handcrafted Bags" },
              { value: "shoes", label: "Shoes" },
              { value: "belts", label: "Belts" },
              { value: "wallets", label: "Wallets" },
              { value: "purses", label: "Purses" },
              { value: "accessories", label: "Accessories" },
            ]}
          />
        </div>

        <div className="w-40">
          <CustomSelect
            value={stockFilter}
            onValueChange={setStockFilter}
            options={[
              { value: "all", label: "All Stock Levels" },
              { value: "high", label: "Healthy Stock" },
              { value: "low", label: "Low / Out of Stock" },
            ]}
          />
        </div>
      </SearchFilterBar>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Add your first handcrafted Fashion Hubsession piece or adjust your filters."
          action={
            <Button asChild>
              <Link href="/products/add">+ Add Product</Link>
            </Button>
          }
        />
      ) : viewMode === "list" ? (
        /* Product List 1 View (matching product-list-1 screenshot) */
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Product name</th>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Material / Collection</th>
                  <th className="px-4 py-3 font-medium">Current Stock</th>
                  <th className="px-4 py-3 font-medium">Unit Price</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((product) => {
                  const stock = getStockLevel(product.quantity);
                  return (
                    <tr key={product._id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <Link
                          href={`/products/${product._id}`}
                          className="flex items-center gap-3 font-medium hover:underline"
                        >
                          <img
                            src={
                              product.attachments?.[0] ||
                              "https://placehold.co/80x80/0B0B0B/C6A15B?text=FH"
                            }
                            alt={product.productName}
                            className="h-10 w-10 rounded-lg border object-cover"
                          />
                          <span>{product.productName}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {product.sku || `FH-${product._id.slice(-5).toUpperCase()}`}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={product.productType} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {[product.material, product.collectionName].filter(Boolean).join(" · ") ||
                          "Handcrafted"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-32 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span>{product.quantity} units</span>
                            <span
                              className={
                                stock.label === "Low" || stock.label === "Out"
                                  ? "font-medium text-rose-600"
                                  : "font-medium text-emerald-600"
                              }
                            >
                              {stock.label}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full ${stock.tone}`}
                              style={{ width: `${stock.percentage}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button asChild size="icon" variant="ghost">
                            <Link href={`/products/${product._id}`} aria-label="View product">
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button asChild size="icon" variant="ghost">
                            <Link href={`/products/${product._id}/edit`} aria-label="Edit product">
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeleteTarget(product)}
                            aria-label="Delete product"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Product List 2 Grid View */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <Card key={product._id} className="overflow-hidden">
              <div className="relative aspect-square bg-muted">
                <img
                  src={
                    product.attachments?.[0] ||
                    "https://placehold.co/400x400/0B0B0B/C6A15B?text=FH"
                  }
                  alt={product.productName}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-2.5 top-2.5">
                  <StatusBadge status={product.isActive ? "active" : "inactive"} />
                </div>
              </div>
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/products/${product._id}`}
                    className="line-clamp-1 font-semibold hover:underline"
                  >
                    {product.productName}
                  </Link>
                  <span className="shrink-0 text-sm font-bold text-brand-gold">
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {product.productType} · {product.material || "Handcrafted"} ·{" "}
                  {product.quantity} in stock
                </p>
                <div className="flex items-center justify-between pt-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/products/${product._id}`}>Details</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href={`/products/${product._id}/edit`}>Edit</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.productName}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleteProduct.isPending}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteProduct.mutateAsync(deleteTarget._id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}

