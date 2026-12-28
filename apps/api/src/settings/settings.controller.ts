import { Body, Controller, Get, Patch } from "@nestjs/common";

import { UpdateSettingsDto } from "./dto/update-settings.dto";
import { SettingsService } from "./settings.service";

@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  find() {
    // TODO: настройки текущего пользователя (цена энергии, валюта).
    throw new Error("TODO: GET /settings");
  }

  @Patch()
  update(@Body() _dto: UpdateSettingsDto) {
    // TODO: обновление настроек текущего пользователя.
    throw new Error("TODO: PATCH /settings");
  }
}
