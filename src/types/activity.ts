import type { MongoEntity } from "./common";

export type ActivityLog = MongoEntity & {
  user:
    | string
    | {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: string;
      };
  action: string;
  details: string;
  ipAddress?: string;
};

