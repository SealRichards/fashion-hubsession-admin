import { z } from "zod";

export const shippingStateSchema = z.object({
  state: z.string().min(2, "State/region name is required"),
  fee: z.coerce.number().min(0, "Fee must be zero or greater"),
  estimatedDays: z.string().min(2, "Estimated delivery time is required"),
});

export const shippingZoneSchema = z.object({
  country: z.string().min(2, "Country name is required"),
  states: z.array(shippingStateSchema).min(1, "Add at least one state or region"),
});

export type ShippingZoneFormValues = z.infer<typeof shippingZoneSchema>;

