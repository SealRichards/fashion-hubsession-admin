"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CustomSelect } from "@/components/ui/custom-select";
import { Switch } from "@/components/ui/switch";
import { TagInput } from "@/components/ui/tag-input";
import { PageHeader } from "@/components/shared";
import {
  useCategories,
  useCollections,
  useCreateProduct,
  useProductTypes,
  useUpdateProduct,
} from "@/hooks";
import { productFormSchema, type ProductFormValues } from "@/validations/product";
import type { Product } from "@/types";

type ProductFormProps = {
  initialProduct?: Product;
};

export function ProductForm({ initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialProduct);
  const { data: categories = [] } = useCategories();
  const { data: collections = [] } = useCollections();
  const { data: productTypes = [] } = useProductTypes();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [existingImages, setExistingImages] = useState<string[]>(
    initialProduct?.attachments ?? [],
  );
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const firstCategoryId = Array.isArray(initialProduct?.categories)
    ? typeof initialProduct.categories[0] === "string"
      ? initialProduct.categories[0]
      : initialProduct.categories[0]?._id ?? ""
    : "";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      productName: initialProduct?.productName ?? "",
      sku: initialProduct?.sku ?? "",
      productType: initialProduct?.productType ?? "",
      collectionName: initialProduct?.collectionName ?? "",
      collectionRef: initialProduct?.collectionRef ?? "",
      availabilityStatus: initialProduct?.availabilityStatus ?? "in_store",
      material: initialProduct?.material ?? "Aso-oke",
      description: initialProduct?.description ?? "",
      careInstructions: initialProduct?.careInstructions ?? "",
      dimensions: initialProduct?.dimensions ?? "",
      price: initialProduct?.price ?? 0,
      compareAtPrice: initialProduct?.compareAtPrice ?? null,
      quantity: initialProduct?.quantity ?? 10,
      colors: (initialProduct?.color ?? []).join(", "),
      sizes: (initialProduct?.size ?? []).join(", "),
      categories: firstCategoryId,
      isHandcrafted: initialProduct?.isHandcrafted ?? true,
      isNewArrival: initialProduct?.isNewArrival ?? false,
      isBestseller: initialProduct?.isBestseller ?? false,
      isFeatured: initialProduct?.isFeatured ?? false,
      isActive: initialProduct?.isActive ?? true,
    },
  });

  const isActive = watch("isActive");
  const isFeatured = watch("isFeatured");
  const isNewArrival = watch("isNewArrival");
  const isHandcrafted = watch("isHandcrafted");

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setNewFiles((prev) => [...prev, ...files].slice(0, 10));
  };

  const onSubmit = async (values: ProductFormValues) => {
    const formData = new FormData();
    formData.append("productName", values.productName);
    formData.append("sku", values.sku || "");
    formData.append("productType", values.productType);
    formData.append("collectionName", values.collectionName || "");
    if (values.collectionRef) {
      formData.append("collectionRef", values.collectionRef);
    }
    formData.append("availabilityStatus", values.availabilityStatus || "in_store");
    formData.append("material", values.material || "");
    formData.append("description", values.description);
    formData.append("careInstructions", values.careInstructions || "");
    formData.append("dimensions", values.dimensions || "");
    formData.append("price", String(values.price));
    if (values.compareAtPrice !== null && values.compareAtPrice !== undefined) {
      formData.append("compareAtPrice", String(values.compareAtPrice));
    }
    formData.append("quantity", String(values.quantity));
    formData.append("colors", values.colors || "");
    formData.append("sizes", values.sizes || "");
    if (values.categories) {
      formData.append("categories", values.categories);
    }
    formData.append("isHandcrafted", String(values.isHandcrafted));
    formData.append("isNewArrival", String(values.isNewArrival));
    formData.append("isBestseller", String(values.isBestseller));
    formData.append("isFeatured", String(values.isFeatured));
    formData.append("isActive", String(values.isActive));

    if (isEdit) {
      formData.append("existingAttachments", JSON.stringify(existingImages));
    }

    for (const file of newFiles) {
      formData.append("attachments", file);
    }

    if (isEdit && initialProduct) {
      await updateProduct.mutateAsync({ id: initialProduct._id, formData });
      router.push(`/products/${initialProduct._id}`);
    } else {
      await createProduct.mutateAsync(formData);
      router.push("/products");
    }
  };

  const isSubmitting = createProduct.isPending || updateProduct.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <PageHeader
        title={isEdit ? `Edit ${initialProduct?.productName}` : "Add Product"}
        description="Build a polished Fashion Hubsession product record with pricing, materials, media, and stock data."
        breadcrumbs={[
          { label: "Store Hone", href: "/dashboard" },
          { label: "Products", href: "/products" },
          { label: isEdit ? "Edit Product" : "Add Product" },
        ]}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => reset()}>
              Reset
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : isEdit
                  ? "Update Product"
                  : "Save Product"}
            </Button>
          </>
        }
      />

      {/* 2-Column Add Product Layout (matching add-product screenshot) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Product Info</CardTitle>
              <CardDescription>
                Set the essentials customers need to identify and trust this handcrafted piece.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="productName">Product Name</Label>
                <Input
                  id="productName"
                  placeholder="e.g., Aso-Oke Royale Top-Handle Bag"
                  {...register("productName")}
                />
                {errors.productName && (
                  <p className="text-xs text-destructive">{errors.productName.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sku">SKU</Label>
                  <Input id="sku" placeholder="FH-BAG-001" {...register("sku")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="productType">Product Type</Label>
                  <CustomSelect
                    id="productType"
                    value={watch("productType") || ""}
                    placeholder={
                      productTypes.length === 0
                        ? "Create a product type first"
                        : "Select product type"
                    }
                    onValueChange={(val) => setValue("productType", val)}
                    options={productTypes.map((pt) => ({
                      value: pt.slug,
                      label: pt.name,
                    }))}
                  />
                  {errors.productType && (
                    <p className="text-xs text-destructive">{errors.productType.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="categories">Category</Label>
                  <CustomSelect
                    id="categories"
                    value={watch("categories") || ""}
                    onValueChange={(val) => setValue("categories", val)}
                    placeholder={
                      categories.length === 0
                        ? "Create a category first"
                        : "Select category"
                    }
                    options={[
                      { value: "", label: "Select category" },
                      ...categories.map((c) => ({
                        value: c._id,
                        label: c.collectionName
                          ? `${c.categoryName} (${c.collectionName})`
                          : c.categoryName,
                      })),
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="material">Material</Label>
                  <Input
                    id="material"
                    placeholder="Aso-oke, Leather, Velvet"
                    {...register("material")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="collectionRef">Collection</Label>
                  <CustomSelect
                    id="collectionRef"
                    value={watch("collectionRef") || ""}
                    placeholder={
                      collections.length === 0
                        ? "Create a collection first"
                        : "Select collection"
                    }
                    onValueChange={(val) => {
                      setValue("collectionRef", val);
                      const matched = collections.find((c) => c._id === val);
                      setValue("collectionName", matched?.name || "");
                    }}
                    options={[
                      { value: "", label: "Select collection" },
                      ...collections.map((c) => ({
                        value: c._id,
                        label: c.name,
                      })),
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="availabilityStatus">Store Availability</Label>
                  <CustomSelect
                    id="availabilityStatus"
                    value={watch("availabilityStatus") || "in_store"}
                    onValueChange={(val) =>
                      setValue(
                        "availabilityStatus",
                        val as "in_store" | "pre_order",
                      )
                    }
                    options={[
                      { value: "in_store", label: "Available in Store" },
                      { value: "pre_order", label: "Pre-Order Only" },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dimensions">Dimensions</Label>
                <Input
                  id="dimensions"
                  placeholder="28cm x 20cm x 11cm"
                  {...register("dimensions")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Describe the craftsmanship, silhouette, lining, and styling notes..."
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="careInstructions">Care Instructions</Label>
                <Input
                  id="careInstructions"
                  placeholder="Store in dust bag; wipe leather with a dry soft cloth."
                  {...register("careInstructions")}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Media</CardTitle>
              <CardDescription>
                Upload high-resolution product images (automatically optimized before Cloudinary storage).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center hover:bg-muted/40">
                <ImagePlus className="h-8 w-8 text-brand-gold" />
                <span className="mt-2 text-sm font-medium">
                  Click to upload product photos
                </span>
                <span className="mt-1 text-xs text-muted-foreground">
                  PNG or JPG, up to 10 images
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={onFileSelect}
                />
              </label>

              {(existingImages.length > 0 || newFiles.length > 0) && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {existingImages.map((url) => (
                    <div
                      key={url}
                      className="group relative aspect-square overflow-hidden rounded-lg border"
                    >
                      <img src={url} alt="Product" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setExistingImages((prev) => prev.filter((item) => item !== url))
                        }
                        className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {newFiles.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="relative flex aspect-square items-center justify-center rounded-lg border bg-muted p-2 text-center text-xs"
                    >
                      <span className="truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setNewFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Pricing &amp; Inventory</CardTitle>
              <CardDescription>
                Set NGN (₦) pricing, compare-at price, and stock availability.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="price">Base Price (NGN ₦)</Label>
                <Input id="price" type="number" step="0.01" {...register("price")} />
                {errors.price && (
                  <p className="text-xs text-destructive">{errors.price.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="compareAtPrice">Compare-at Price (Optional)</Label>
                <Input
                  id="compareAtPrice"
                  type="number"
                  step="0.01"
                  {...register("compareAtPrice")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="quantity">Stock Quantity</Label>
                <Input id="quantity" type="number" {...register("quantity")} />
                {errors.quantity && (
                  <p className="text-xs text-destructive">{errors.quantity.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="colors">Colors (press Enter to add)</Label>
                <TagInput
                  id="colors"
                  value={watch("colors") || ""}
                  onValueChange={(val) => setValue("colors", val)}
                  placeholder="Luxury Black (press Enter)"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sizes">Sizes (press Enter to add)</Label>
                <TagInput
                  id="sizes"
                  value={watch("sizes") || ""}
                  onValueChange={(val) => setValue("sizes", val)}
                  placeholder="Small, Medium, Large (press Enter)"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status &amp; Visibility</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Active in Storefront</Label>
                <Switch
                  id="isActive"
                  checked={isActive}
                  onCheckedChange={(checked) => setValue("isActive", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isFeatured">Featured Collection</Label>
                <Switch
                  id="isFeatured"
                  checked={isFeatured}
                  onCheckedChange={(checked) => setValue("isFeatured", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isNewArrival">New Arrival</Label>
                <Switch
                  id="isNewArrival"
                  checked={isNewArrival}
                  onCheckedChange={(checked) => setValue("isNewArrival", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isHandcrafted">Handcrafted Piece</Label>
                <Switch
                  id="isHandcrafted"
                  checked={isHandcrafted}
                  onCheckedChange={(checked) => setValue("isHandcrafted", checked)}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

