import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import {
  GSTIN_PATTERN,
  PHONE_PATTERN,
  PINCODE_PATTERN,
} from '../../common/validation/patterns.js';
import { NormalizeEmail, OptionalUpperCase, Trim } from '../../common/validation/transforms.js';

export class WorkshopFieldsDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @Trim()
  @Matches(PHONE_PATTERN, { message: 'phone must be a valid phone number' })
  phone: string;

  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  address: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  city: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  state: string;

  @Trim()
  @Matches(PINCODE_PATTERN, { message: 'pincode must be a 6 digit PIN code' })
  pincode: string;

  @OptionalUpperCase()
  @IsOptional()
  @Matches(GSTIN_PATTERN, { message: 'gstNumber must be a valid 15 character GSTIN' })
  gstNumber?: string | null;
}
