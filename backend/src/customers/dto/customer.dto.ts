import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import {
  GSTIN_PATTERN,
  PHONE_DIGITS_PATTERN,
  PINCODE_PATTERN,
} from '../../common/validation/patterns.js';
import {
  NormalizePhone,
  OptionalText,
  OptionalUpperCase,
  Trim,
} from '../../common/validation/transforms.js';
import { CustomerType } from '../../generated/prisma/enums.js';

export class CustomerDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @NormalizePhone()
  @Matches(PHONE_DIGITS_PATTERN, { message: 'phone must be a valid phone number' })
  phone: string;

  @NormalizePhone()
  @IsOptional()
  @Matches(PHONE_DIGITS_PATTERN, { message: 'alternatePhone must be a valid phone number' })
  alternatePhone?: string | null;

  @OptionalText()
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  state?: string | null;

  @OptionalText()
  @IsOptional()
  @Matches(PINCODE_PATTERN, { message: 'pincode must be a 6 digit PIN code' })
  pincode?: string | null;

  @IsIn(Object.values(CustomerType))
  customerType: CustomerType;

  @OptionalUpperCase()
  @IsOptional()
  @Matches(GSTIN_PATTERN, { message: 'gstNumber must be a valid 15 character GSTIN' })
  gstNumber?: string | null;

  @OptionalText()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;

  /** Set after the user has seen the possible duplicates and chosen to save anyway. */
  @IsOptional()
  @IsBoolean()
  allowDuplicate?: boolean;
}
