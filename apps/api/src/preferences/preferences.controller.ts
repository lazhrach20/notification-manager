import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PostPreferencesDto } from './dto/preference-commands.dto';
import { PreferencesService } from './preferences.service';

@Controller('users/:id/preferences')
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get()
  getPreferences(@Param('id') userId: string) {
    return this.preferencesService.getPreferences(userId);
  }

  @Post()
  updatePreferences(
    @Param('id') userId: string,
    @Body() body: PostPreferencesDto,
  ) {
    return this.preferencesService.updatePreferences(userId, body.commands);
  }
}
