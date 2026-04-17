import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { UsersService } from '../users/users.service';

@Injectable()
export class NotificationsService {
  constructor(private usersService: UsersService) {}

  async upsertExpoPushToken(userId: string, token: string) {
    const trimmed = (token || '').trim();
    if (!trimmed) return;
    // Basic validation for Expo tokens; avoid hard dependency on expo-server-sdk (ESM)
    if (!/^ExponentPushToken\[[^\]]+\]$/.test(trimmed) && !/^ExpoPushToken\[[^\]]+\]$/.test(trimmed)) {
      // Ignore invalid tokens silently to avoid breaking the app
      return;
    }
    await this.usersService.setExpoPushToken(userId, trimmed);
  }

  async sendFriendRequestPush(receiverUserId: string, sender: { name?: string; email?: string }) {
    const receiver = await this.usersService.findOne(receiverUserId);
    const token = receiver.expoPushToken;
    if (
      !token ||
      (!/^ExponentPushToken\[[^\]]+\]$/.test(token) && !/^ExpoPushToken\[[^\]]+\]$/.test(token))
    ) {
      return;
    }

    const title = 'Nouvelle invitation';
    const from = sender?.name || sender?.email || 'Quelqu’un';
    const body = `${from} vous a envoyé une invitation.`;

    try {
      await axios.post('https://exp.host/--/api/v2/push/send', {
        to: token,
        sound: 'default',
        title,
        body,
        data: { type: 'friend_request' },
      });
    } catch (_) {
      // Non-blocking; push failures should not break API flow
    }
  }
}

