import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Browsers send the refresh token as a cookie; native apps send it in the body. */
export class RefreshDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  refreshToken?: string;
}
