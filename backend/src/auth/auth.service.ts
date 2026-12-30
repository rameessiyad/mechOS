import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { publicUserSelect, type PublicUser } from '../users/user.select.js';
import type { LoginDto } from './dto/login.dto.js';
import type { SetupDto } from './dto/setup.dto.js';
import { PasswordService } from './password.service.js';
import { TokenService, type IssuedTokens } from './token.service.js';

export interface Session {
  user: PublicUser;
  tokens: IssuedTokens;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
  ) {}

  async isSetupRequired(): Promise<boolean> {
    return (await this.prisma.user.count()) === 0;
  }

  /** One-time creation of the workshop and its owner. */
  async setup(dto: SetupDto): Promise<Session> {
    const alreadyDone = new ConflictException(
      'Initial setup is already complete. Please sign in instead.',
    );
    if (!(await this.isSetupRequired())) throw alreadyDone;

    const passwordHash = await this.passwords.hash(dto.password);
    let user: PublicUser;
    try {
      // A nested write runs in one transaction; Workshop.singleton blocks a concurrent second run.
      const workshop = await this.prisma.workshop.create({
        data: {
          ...dto.workshop,
          users: {
            create: { name: dto.name, email: dto.email, passwordHash, role: 'OWNER' },
          },
        },
        select: { users: { select: publicUserSelect } },
      });
      user = workshop.users[0];
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw alreadyDone;
      }
      throw error;
    }

    return { user, tokens: await this.tokens.issue(user) };
  }

  async login(dto: LoginDto): Promise<Session> {
    const invalid = new UnauthorizedException('Incorrect email or password');

    const record = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { ...publicUserSelect, passwordHash: true },
    });
    if (!record) {
      await this.passwords.verifyDummy(dto.password);
      throw invalid;
    }

    const { passwordHash, ...user } = record;
    if (!(await this.passwords.verify(passwordHash, dto.password)) || !user.isActive) {
      throw invalid;
    }

    await this.tokens.purgeExpired(user.id);
    return { user, tokens: await this.tokens.issue(user) };
  }

  async refresh(refreshToken: string): Promise<Session> {
    const { userId, tokens } = await this.tokens.rotate(refreshToken);
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: publicUserSelect,
    });
    return { user, tokens };
  }
}
