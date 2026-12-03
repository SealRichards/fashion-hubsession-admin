import type { MongoEntity } from "./common";

export type DeliveryStateFee = {
  _id?: string;
  state: string;
  fee: number;
  estimatedDays: string;
};

export type DeliveryFeeZone = MongoEntity & {
  country: string;
  states: DeliveryStateFee[];
};

export type DeliveryFeePayload = {
  country: string;
  states: DeliveryStateFee[];
};

