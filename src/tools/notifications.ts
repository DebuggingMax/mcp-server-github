import { z } from 'zod';
import { Octokit } from '@octokit/rest';

/**
 * Notification Tools
 */

export const listNotificationsSchema = z.object({
  all: z.boolean().optional().default(false).describe('Show all notifications, including read'),
  participating: z.boolean().optional().default(false).describe('Only show notifications you are participating in'),
  per_page: z.number().optional().default(30),
});

export const markNotificationReadSchema = z.object({
  thread_id: z.string().describe('Notification thread ID'),
});

export async function listNotifications(octokit: Octokit, params: z.infer<typeof listNotificationsSchema>) {
  const response = await octokit.activity.listNotificationsForAuthenticatedUser({
    all: params.all,
    participating: params.participating,
    per_page: params.per_page,
  });

  return response.data.map(notification => ({
    id: notification.id,
    reason: notification.reason,
    unread: notification.unread,
    subject: {
      title: notification.subject.title,
      type: notification.subject.type,
    },
    repository: notification.repository.full_name,
    updated_at: notification.updated_at,
  }));
}

export async function markNotificationRead(octokit: Octokit, params: z.infer<typeof markNotificationReadSchema>) {
  await octokit.activity.markThreadAsRead({
    thread_id: parseInt(params.thread_id, 10),
  });

  return { success: true, thread_id: params.thread_id };
}

export async function markAllNotificationsRead(octokit: Octokit) {
  await octokit.activity.markNotificationsAsRead({
    read: true,
  });

  return { success: true };
}
