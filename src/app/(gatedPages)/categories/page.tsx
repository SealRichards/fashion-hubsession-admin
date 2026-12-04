"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSelect } from "@/components/ui/custom-select";
import { Loader, PageHeader, StatusBadge } from "@/components/shared";
import {
  useCategories,
  useCollections,
  useCreateCategory,
  useCreateCollection,
  useCreateProductType,
  useDeleteCategory,
  useDeleteCollection,
  useDeleteProductType,
  useProductTypes,
} from "@/hooks";
import { categorySchema, type CategoryFormValues } from "@/validations/store";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();
  const { data: collections = [], isLoading: collectionsLoading } = useCollections();
  const { data: productTypes = [], isLoading: typesLoading } = useProductTypes();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const createCollection = useCreateCollection();
  const deleteCollection = useDeleteCollection();
  const createProductType = useCreateProductType();
  const deleteProductType = useDeleteProductType();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [collectionName, setCollectionName] = useState("");
  const [collectionDescription, setCollectionDescription] = useState("");
  const [productTypeName, setProductTypeName] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { collectionId: "", categoryType: "" },
  });

  const onCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectionName.trim()) return;
    await createCollection.mutateAsync({
      name: collectionName.trim(),
      description: collectionDescription.trim(),
    });
    setCollectionName("");
    setCollectionDescription("");
  };

  const onCreateProductType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productTypeName.trim()) return;
    await createProductType.mutateAsync({ name: productTypeName.trim() });
    setProductTypeName("");
  };

  const onSubmit = async (values: CategoryFormValues) => {
    const subcategories = (values.subcategoriesText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((subcategoryName) => ({ subcategoryName }));

    const matchedCollection = collections.find((c) => c._id === values.collectionId);

    await createCategory.mutateAsync({
      categoryName: values.categoryName,
      collectionId: values.collectionId,
      collectionName: matchedCollection?.name || "",
      categoryType: matchedCollection?.slug || "general",
      description: values.description,
      subcategories,
    });
    reset();
  };

  if (isLoading || collectionsLoading || typesLoading)
    return <Loader label="Loading collections, product types & categories..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collections & Categories"
        description="Create unique Fashion Hubsession collections and organize product categories under them."
        breadcrumbs={[{ label: "Treasury & Storefront", href: "/dashboard" }, { label: "Categories" }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Create Collection</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreateCollection} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="collectionName">Collection Name (Unique)</Label>
                <Input
                  id="collectionName"
                  placeholder="e.g. Heritage Aso-Oke, Atelier Leather"
                  value={collectionName}
                  onChange={(e) => setCollectionName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="collectionDescription">Description (Optional)</Label>
                <Input
                  id="collectionDescription"
                  placeholder="Handcrafted seasonal pieces"
                  value={collectionDescription}
                  onChange={(e) => setCollectionDescription(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={createCollection.isPending || !collectionName.trim()}>
                {createCollection.isPending ? "Creating..." : "Create Collection"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>All Collections ({collections.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {collections.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No collections created yet. Create a collection on the left before adding categories.
              </p>
            ) : (
              collections.map((col) => (
                <div
                  key={col._id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm">{col.name}</h4>
                      <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {col.slug}
                      </span>
                    </div>
                    {col.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{col.description}</p>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteCollection.mutate(col._id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Create Product Type</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreateProductType} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="productTypeName">Product Type Name (Unique)</Label>
                <Input
                  id="productTypeName"
                  placeholder="e.g. Handcrafted Bags, Shoes, Dresses"
                  value={productTypeName}
                  onChange={(e) => setProductTypeName(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createProductType.isPending || !productTypeName.trim()}
              >
                {createProductType.isPending ? "Creating..." : "Create Product Type"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>All Product Types ({productTypes.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {productTypes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No product types created yet. Add product types on the left to use them when creating products.
              </p>
            ) : (
              productTypes.map((pt) => (
                <div
                  key={pt._id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm">{pt.name}</h4>
                    <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {pt.slug}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteProductType.mutate(pt._id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Add Category</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="categoryName">Category Name</Label>
                <Input id="categoryName" placeholder="Handcrafted Bags" {...register("categoryName")} />
                {errors.categoryName && (
                  <p className="text-xs text-destructive">{errors.categoryName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="collectionId">Collection</Label>
                <CustomSelect
                  id="collectionId"
                  value={watch("collectionId") || ""}
                  placeholder={collections.length === 0 ? "Create a collection first" : "Select a collection"}
                  onValueChange={(val) => setValue("collectionId", val)}
                  options={collections.map((col) => ({
                    value: col._id,
                    label: col.name,
                  }))}
                />
                {errors.collectionId && (
                  <p className="text-xs text-destructive">{errors.collectionId.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subcategoriesText">Subcategories (comma-separated)</Label>
                <Input
                  id="subcategoriesText"
                  placeholder="Aso-Oke Bags, Leather Bags, Velvet Bags"
                  {...register("subcategoriesText")}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createCategory.isPending || collections.length === 0}
              >
                {createCategory.isPending ? "Saving..." : "Create Category"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>All Categories ({categories.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex items-start justify-between rounded-lg border p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{cat.categoryName}</h4>
                    <StatusBadge status={cat.collectionName || cat.categoryType} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {(cat.subcategories ?? []).map((s) => s.subcategoryName).join(" · ") ||
                      "No subcategories"}
                  </p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={deletingId === cat._id}
                  onClick={async () => {
                    setDeletingId(cat._id);
                    await deleteCategory.mutateAsync(cat._id);
                    setDeletingId(null);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

