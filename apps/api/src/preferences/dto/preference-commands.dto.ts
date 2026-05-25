import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class PreferenceCommandDto {
  @IsIn(['set_channel', 'set_quiet_hours'])
  op!: 'set_channel' | 'set_quiet_hours';

  @ValidateIf((o: PreferenceCommandDto) => o.op === 'set_channel')
  @IsString()
  @IsNotEmpty()
  notificationType?: string;

  @ValidateIf((o: PreferenceCommandDto) => o.op === 'set_channel')
  @IsString()
  @IsNotEmpty()
  channel?: string;

  @ValidateIf((o: PreferenceCommandDto) => o.op === 'set_channel')
  @IsBoolean()
  enabled?: boolean;

  @ValidateIf((o: PreferenceCommandDto) => o.op === 'set_quiet_hours')
  @IsString()
  @IsNotEmpty()
  start?: string;

  @ValidateIf((o: PreferenceCommandDto) => o.op === 'set_quiet_hours')
  @IsString()
  @IsNotEmpty()
  end?: string;

  @ValidateIf((o: PreferenceCommandDto) => o.op === 'set_quiet_hours')
  @IsString()
  @IsNotEmpty()
  timezone?: string;
}

export class PostPreferencesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PreferenceCommandDto)
  commands!: PreferenceCommandDto[];
}
