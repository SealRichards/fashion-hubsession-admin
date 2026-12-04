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
import { useCategories, useCreateCategory, useDeleteCategory } from "@/hooks";
import { categorySchema, type CategoryFormValues } from "@/validations/store";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, reset } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { categoryType: "bags" },
  });

  const onSubmit = async (values: CategoryFormValues) => {
    const subcategories = (values.subcategoriesText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((subcategoryName) => ({ subcategoryName }));

    await createCategory.mutateAsync({
      categoryName: values.categoryName,
      categoryType: values.categoryType,
      description: values.description,
      subcategories,
    });
    reset();
  };

  if (isLoading) return <Loader label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage Fashion Hubsession product categories and subcategories."
        breadcrumbs={[{ label: "Store", href: "/dashboard" }, { label: "Categories" }]}
      />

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
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="categoryType">Group</Label>
                <CustomSelect
                  id="categoryType"
                  value={watch("categoryType") || "bags"}
                  onValueChange={(val) =>
                    setValue(
                      "categoryType",
                      val as CategoryFormValues["categoryType"],
                    )
                  }
                  options={[
                    { value: "bags", label: "Bags & Purses" },
                    { value: "shoes_accessories", label: "Shoes & Accessories" },
                    { value: "general", label: "General" },
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subcategoriesText">Subcategories (comma-separated)</Label>
                <Input
                  id="subcategoriesText"
                  placeholder="Aso-Oke Bags, Leather Bags, Velvet Bags"
                  {...register("subcategoriesText")}
                />
              </div>
              <Button type="submit" className="w-full" disabled={createCategory.isPending}>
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
                    <StatusBadge status={cat.categoryType} />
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

