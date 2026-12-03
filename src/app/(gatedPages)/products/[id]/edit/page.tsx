"use client";

import React from "react";
import { useParams } from "next/navigation";
import { ProductForm } from "@/components/products/ProductForm";
import { Loader } from "@/components/shared";
import { useProductDetail } from "@/hooks";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const { data: product, isLoading } = useProductDetail(params.id);

  if (isLoading) return <Loader label="Loading product..." />;
  if (!product) return null;

  return <ProductForm initialProduct={product} />;
}

