import { z } from "zod";

import { NotificationStatusList } from "../../constants/notification";

export const sendManualReminderSchema = z.object({
  customNote: z.string().trim().max(300).optional(),
});

export type SendManualReminderDto = z.infer<typeof sendManualReminderSchema>;

export const greenApiWebhookSchema = z
  .object({
    typeWebhook: z.string(),
    instanceData: z
      .object({
        idInstance: z.union([z.string(), z.number()]).optional(),
        wid: z.string().optional(),
        typeInstance: z.string().optional(),
      })
      .optional(),
    timestamp: z.number().optional(),
    idMessage: z.string().optional(),
    status: z.string().optional(),
    senderData: z
      .object({
        chatId: z.string().optional(),
        sender: z.string().optional(),
        senderName: z.string().optional(),
      })
      .optional(),
    messageData: z
      .object({
        typeMessage: z.string().optional(),
        textMessageData: z
          .object({
            textMessage: z.string().optional(),
          })
          .optional(),
      })
      .optional(),
  })
  .passthrough();

export type GreenApiWebhookDto = z.infer<typeof greenApiWebhookSchema>;

export const renewalNotificationResponseSchema = z.object({
  id: z.string(),
  gamingDeviceId: z.string(),
  gamingAccountId: z.string(),
  recipientPhone: z.string(),
  accountEndDate: z.union([z.string(), z.date()]),
  amountBs: z.number(),
  messageContent: z.string(),
  providerMsgId: z.string().nullable().optional(),
  status: z.enum(NotificationStatusList),
  errorMessage: z.string().nullable().optional(),
  sentAt: z.union([z.string(), z.date()]),
  deliveredAt: z.union([z.string(), z.date()]).nullable().optional(),
  readAt: z.union([z.string(), z.date()]).nullable().optional(),
});

export type RenewalNotificationResponseDto = z.infer<
  typeof renewalNotificationResponseSchema
>;
