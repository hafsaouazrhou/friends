// src/modules/users/users.controller.ts
import {
  Controller,
  Get,
  Put,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ── Self-management routes ──────────────────────────────────────────────────

  @Get('me')
  @ApiOperation({ summary: 'Récupérer mon profil' })
  getMe(@Request() req) {
    return this.usersService.findOne(req.user.id);
  }

  @Put('me')
  @ApiOperation({ summary: 'Mettre à jour mon profil (name, avatar)' })
  updateMe(
    @Request() req,
    @Body() body: { name?: string; avatar?: string },
  ) {
    return this.usersService.updateProfile(req.user.id, body);
  }

  @Patch('me/password')
  @ApiOperation({ summary: 'Changer mon mot de passe' })
  changePassword(
    @Request() req,
    @Body() body: { oldPassword: string; newPassword: string },
  ) {
    return this.usersService.changePassword(
      req.user.id,
      body.oldPassword,
      body.newPassword,
    );
  }

  @Delete('me')
  @ApiOperation({ summary: 'Supprimer mon compte' })
  @HttpCode(HttpStatus.OK)
  deleteMe(@Request() req) {
    return this.usersService.deleteAccount(req.user.id);
  }

  // ── Generic routes ──────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'Lister tous les utilisateurs' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get('search')
  @ApiOperation({ summary: 'Rechercher des utilisateurs par nom ou email' })
  search(@Query('q') query: string) {
    return this.usersService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un utilisateur par ID' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}