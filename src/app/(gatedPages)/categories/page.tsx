"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useMemo, useState } from "react";
import { Pencil, PlusCircle, Search, Trash2, X } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSelect } from "@/components/ui/custom-select";
import { PageHeader, StatusBadge } from "@/components/shared";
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
  useUpdateCategory,
} from "@/hooks";
import { categorySchema, type CategoryFormValues } from "@/validations/store";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();
  const { data: collections = [], isLoading: collectionsLoading } = useCollections();
  const { data: productTypes = [], isLoading: typesLoading } = useProductTypes();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const createCollection = useCreateCollection();
  const deleteCollection = useDeleteCollection();
  const createProductType = useCreateProductType();
  const deleteProductType = useDeleteProductType();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [collectionName, setCollectionName] = useState("");
  const [collectionDescription, setCollectionDescription] = useState("");
  const [productTypeName, setProductTypeName] = useState("");
  const [subQuery, setSubQuery] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { collectionId: "", categoryType: "", subcategories: [] },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "subcategories",
  });

  const existingSubCategories = useMemo(
    () =>
      Array.from(
        new Set(
          categories.flatMap((c) =>
            (c.subcategories ?? []).map((s) => s.subcategoryName),
          ),
        ),
      ),
    [categories],
  );

  const suggestions = useMemo(() => {
    if (!subQuery.trim()) return [];
    const currentSubs = fields.map((f) => f.subcategoryName.toLowerCase());
    return existingSubCategories
      .filter((s) => s.toLowerCase().includes(subQuery.toLowerCase()))
      .filter((s) => !currentSubs.includes(s.toLowerCase()));
  }, [subQuery, existingSubCategories, fields]);

  const handleAddSub = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = fields.some(
      (f) => f.subcategoryName.toLowerCase() === trimmed.toLowerCase(),
    );
    if (!exists) {
      append({ subcategoryName: trimmed });
    }
    setSubQuery("");
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    const matchedCol = collections.find(
      (col) =>
        col._id === cat.collectionRef ||
        col.name.toLowerCase() === (cat.collectionName || "").toLowerCase() ||
        col.slug === cat.categoryType,
    );
    setValue("categoryName", cat.categoryName);
    setValue("collectionId", matchedCol?._id || cat.collectionRef || "");
    setValue("categoryType", cat.categoryType || "");
    replace(
      (cat.subcategories ?? []).map((s) => ({
        subcategoryName: s.subcategoryName,
      })),
    );
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    reset({ categoryName: "", collectionId: "", categoryType: "", subcategories: [] });
    setSubQuery("");
  };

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
    const subcategories = (values.subcategories ?? []).map((s) => ({
      subcategoryName: s.subcategoryName.trim(),
    }));

    const matchedCollection = collections.find((c) => c._id === values.collectionId);
    const payload = {
      categoryName: values.categoryName,
      collectionId: values.collectionId,
      collectionName: matchedCollection?.name || "",
      categoryType: matchedCollection?.slug || "general",
      description: values.description,
      subcategories,
    };

    if (editingCategory) {
      await updateCategory.mutateAsync({ id: editingCategory._id, payload });
      setEditingCategory(null);
    } else {
      await createCategory.mutateAsync(payload);
    }
    reset({ categoryName: "", collectionId: "", categoryType: "", subcategories: [] });
    setSubQuery("");
  };

  if (isLoading || collectionsLoading || typesLoading)
    return <TablePageSkeleton />;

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
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{editingCategory ? "Edit Category" : "Add Category"}</CardTitle>
            {editingCategory && (
              <Button type="button" size="sm" variant="ghost" onClick={cancelEdit}>
                Cancel
              </Button>
            )}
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
              <div className="space-y-2.5">
                <Label>Sub-Categories</Label>
                <div className="relative">
                  <div className="relative flex items-center">
                    <Input
                      placeholder="Type sub-category and press Enter..."
                      value={subQuery}
                      onChange={(e) => setSubQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSub(subQuery);
                        }
                      }}
                      className="pr-11"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="absolute right-1 h-8 w-8 text-brand-black hover:bg-muted"
                      onClick={() => handleAddSub(subQuery)}
                      aria-label="Add sub-category"
                    >
                      <PlusCircle className="h-5 w-5" />
                    </Button>
                  </div>

                  {suggestions.length > 0 && (
                    <div className="absolute z-20 mt-1 w-full rounded-lg border bg-card shadow-lg">
                      <ul className="py-1">
                        {suggestions.map((s) => (
                          <li
                            key={s}
                            onClick={() => handleAddSub(s)}
                            className="flex cursor-pointer items-center px-3 py-2 text-sm hover:bg-muted"
                          >
                            <Search className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {fields.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {fields.map((field, index) => (
                      <span
                        key={field.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 text-xs font-medium text-foreground"
                      >
                        <span>{field.subcategoryName}</span>
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          aria-label={`Remove ${field.subcategoryName}`}
                          className="rounded-full p-0.5 hover:bg-brand-gold/25"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={
                  createCategory.isPending ||
                  updateCategory.isPending ||
                  collections.length === 0
                }
              >
                {createCategory.isPending || updateCategory.isPending
                  ? "Saving..."
                  : editingCategory
                    ? "Update Category"
                    : "Create Category"}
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
                className="flex items-start justify-between gap-4 rounded-xl border p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-semibold">{cat.categoryName}</h4>
                    <StatusBadge status={cat.collectionName || cat.categoryType} />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Sub-Categories ({(cat.subcategories ?? []).length})
                    </p>
                    {(cat.subcategories ?? []).length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {(cat.subcategories ?? []).map((sub, idx) => (
                          <span
                            key={sub._id || `${cat._id}-sub-${idx}`}
                            className="inline-flex items-center rounded-full border border-brand-gold/30 bg-brand-gold/10 px-2.5 py-0.5 text-xs font-medium text-foreground"
                          >
                            {sub.subcategoryName}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No subcategories</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => handleEditCategory(cat)}
                    title="Edit category"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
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
                    title="Delete category"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

