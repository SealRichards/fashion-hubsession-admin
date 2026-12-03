import React from "react";
import TransactionDetailClient from "./client";

export default function TransactionDetailPage({ params }: { params: { id: string } }) {
  return <TransactionDetailClient id={params.id} />;
}

