import type { MongoEntity } from "./common";

export type NotificationType =
  | "order"
  | "payment"
  | "newsletter"
  | "auth"
  | "system"
  | "inquiry";

export type NotificationItem = MongoEntity & {
  user:
    | string
    | {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: string;
      };
  title: string;
  description: string;
  type: NotificationType;
  onClick: string;
  read: boolean;
};

export type BroadcastNotificationPayload = {
  targetUserId?: string;
  title: string;
  description: string;
  type?: NotificationType;
  onClick?: string;
};

