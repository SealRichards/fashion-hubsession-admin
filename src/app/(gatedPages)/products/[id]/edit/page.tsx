"use client";

import { FormPageSkeleton } from "@/components/Skeletons";
import React from "react";
import { useParams } from "next/navigation";
import { ProductForm } from "@/components/products/ProductForm";
import { useProductDetail } from "@/hooks";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const { data: product, isLoading } = useProductDetail(params.id);

  if (isLoading) return <FormPageSkeleton />;
  if (!product) return null;

  return <ProductForm initialProduct={product} />;
}

