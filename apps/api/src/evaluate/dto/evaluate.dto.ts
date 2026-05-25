import { IsISO8601, IsNotEmpty, IsString } from 'class-validator';

export class EvaluateRequestDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  notificationType!: string;

  @IsString()
  @IsNotEmpty()
  channel!: string;

  @IsString()
  @IsNotEmpty()
  region!: string;

  @IsISO8601()
  datetime!: string;
}

export class EvaluateResponseDto {
  decision!: string;
  reason!: string;
}
