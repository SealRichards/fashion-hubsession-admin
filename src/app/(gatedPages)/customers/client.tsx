"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from "@/components/shared";
import { useAdminCustomers, useUpdateCustomerRole } from "@/hooks";
import { formatDate } from "@/utils/formatters";

export default function CustomersClient() {
  const [search, setSearch] = useState("");
  const { data: customers = [], isLoading } = useAdminCustomers();
  const updateRole = useUpdateCustomerRole();

  const filtered = useMemo(() => {
    return customers.filter(
      (c) =>
        !search ||
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()),
    );
  }, [customers, search]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="View Fashion Hubsession shoppers, order counts, and account verification status."
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Customers" },
        ]}
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search customers by name or email..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Registered customers will appear here."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium text-center">Orders</th>
                  <th className="px-4 py-3 font-medium text-center">Wishlist</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((customer) => (
                  <tr key={customer._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 align-middle">
                      <Link
                        href={`/customers/${customer._id}`}
                        className="font-medium hover:underline"
                      >
                        {customer.firstName} {customer.lastName}
                      </Link>
                      <p className="text-xs text-muted-foreground">{customer.email}</p>
                    </td>
                    <td className="px-4 py-3 align-middle text-xs text-muted-foreground">
                      {customer.phoneNumber || "—"}
                    </td>
                    <td className="px-4 py-3 align-middle text-center font-medium">
                      {customer.orderCount}
                    </td>
                    <td className="px-4 py-3 align-middle text-center text-muted-foreground">
                      {customer.wishlistCount}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          customer.role === "admin"
                            ? "bg-brand-black text-brand-gold"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {customer.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <StatusBadge
                        status={customer.isVerified ? "active" : "Pending"}
                      />
                    </td>
                    <td className="px-4 py-3 align-middle text-xs text-muted-foreground">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-4 py-3 align-middle text-right space-x-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          updateRole.mutate({
                            id: customer._id,
                            role: customer.role === "admin" ? "user" : "admin",
                          })
                        }
                      >
                        {customer.role === "admin" ? "Set User" : "Make Admin"}
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/customers/${customer._id}`}>Profile</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

