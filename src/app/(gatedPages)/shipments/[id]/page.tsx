import React from "react";
import ShipmentDetailClient from "./client";

export default function ShipmentDetailPage({ params }: { params: { id: string } }) {
  return <ShipmentDetailClient id={params.id} />;
}

