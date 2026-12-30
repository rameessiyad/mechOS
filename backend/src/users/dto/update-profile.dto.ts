import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/validation/transforms.js';

export class UpdateProfileDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;
}
