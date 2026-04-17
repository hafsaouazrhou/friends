import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Post('push-token')
  @ApiOperation({ summary: 'Register expo push token for current user' })
  async registerToken(@Request() req, @Body('token') token: string) {
    await this.notificationsService.upsertExpoPushToken(req.user.id, token);
    return { message: 'Push token saved' };
  }
}

