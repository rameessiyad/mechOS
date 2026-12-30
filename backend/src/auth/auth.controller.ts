import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import { TrustedOriginGuard } from '../common/guards/trusted-origin.guard.js';
import type { Env } from '../config/env.js';
import { UsersService } from '../users/users.service.js';
import { AuthService, type Session } from './auth.service.js';
import type { AuthUser } from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshDto } from './dto/refresh.dto.js';
import { SetupDto } from './dto/setup.dto.js';
import { REFRESH_COOKIE, refreshCookieOptions } from './refresh-cookie.js';
import { TokenService } from './token.service.js';

const STRICT_LIMIT = { default: { limit: 10, ttl: 60_000 } };
const isNativeClient = (request: Request) => request.headers['x-client-type'] === 'mobile';

@Controller('auth')
@UseGuards(TrustedOriginGuard)
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokenService,
    private readonly users: UsersService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Public()
  @Get('setup-status')
  async setupStatus() {
    return { setupRequired: await this.auth.isSetupRequired() };
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle(STRICT_LIMIT)
  @Post('setup')
  async setup(
    @Body() dto: SetupDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.deliver(await this.auth.setup(dto), response, isNativeClient(request));
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle(STRICT_LIMIT)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.deliver(await this.auth.login(dto), response, isNativeClient(request));
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() dto: RefreshDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    // A token that arrived as a cookie is never echoed in the body, so page scripts cannot read it.
    const fromBody = dto.refreshToken;
    const token = fromBody ?? this.readCookie(request);
    if (!token) throw new UnauthorizedException('Not signed in');
    return this.deliver(await this.auth.refresh(token), response, fromBody !== undefined);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Body() dto: RefreshDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = dto.refreshToken ?? this.readCookie(request);
    if (token) await this.tokens.revoke(token);
    response.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.users.findPublic(user.id);
  }

  private readCookie(request: Request): string | undefined {
    const cookies = request.cookies as Record<string, string | undefined>;
    return cookies[REFRESH_COOKIE];
  }

  private cookieOptions() {
    return refreshCookieOptions({
      NODE_ENV: this.config.get('NODE_ENV', { infer: true }),
      COOKIE_SAME_SITE: this.config.get('COOKIE_SAME_SITE', { infer: true }),
    });
  }

  private deliver({ user, tokens }: Session, response: Response, tokenInBody: boolean) {
    const { refreshToken, refreshExpiresAt, accessToken, expiresIn } = tokens;
    if (tokenInBody) return { user, accessToken, expiresIn, refreshToken };

    response.cookie(REFRESH_COOKIE, refreshToken, {
      ...this.cookieOptions(),
      expires: refreshExpiresAt,
    });
    return { user, accessToken, expiresIn };
  }
}
