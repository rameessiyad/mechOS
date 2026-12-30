import { Type } from 'class-transformer';
import {
  IsDefined,
  IsEmail,
  IsNotEmpty,
  IsObject,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  PASSWORD_PATTERN,
} from '../../common/validation/patterns.js';
import { NormalizeEmail, Trim } from '../../common/validation/transforms.js';
import { WorkshopFieldsDto } from '../../workshop/dto/workshop-fields.dto.js';

export class SetupDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(PASSWORD_MIN)
  @MaxLength(PASSWORD_MAX)
  @Matches(PASSWORD_PATTERN, { message: 'password must contain a letter and a number' })
  password: string;

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => WorkshopFieldsDto)
  workshop: WorkshopFieldsDto;
}
