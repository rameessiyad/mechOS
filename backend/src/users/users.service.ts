import { BadRequestException, Injectable } from '@nestjs/common';
import { PasswordService } from '../auth/password.service.js';
import { TokenService } from '../auth/token.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ChangePasswordDto } from './dto/change-password.dto.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';
import { publicUserSelect, type PublicUser } from './user.select.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
  ) {}

  findPublic(id: string): Promise<PublicUser> {
    return this.prisma.user.findUniqueOrThrow({ where: { id }, select: publicUserSelect });
  }

  updateProfile(id: string, dto: UpdateProfileDto): Promise<PublicUser> {
    return this.prisma.user.update({
      where: { id },
      data: { name: dto.name },
      select: publicUserSelect,
    });
  }

  /** Signs out every session, including the current one. */
  async changePassword(id: string, dto: ChangePasswordDto): Promise<void> {
    const { passwordHash } = await this.prisma.user.findUniqueOrThrow({
      where: { id },
      select: { passwordHash: true },
    });
    // 400 rather than 401: the session is valid, only the submitted value is wrong.
    if (!(await this.passwords.verify(passwordHash, dto.currentPassword))) {
      throw new BadRequestException('Current password is incorrect');
    }
    await this.prisma.user.update({
      where: { id },
      data: { passwordHash: await this.passwords.hash(dto.newPassword) },
    });
    await this.tokens.revokeAllForUser(id);
  }
}
