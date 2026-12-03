import React from "react";
import ProductDetailClient from "./client";

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  return <ProductDetailClient id={params.id} />;
}

