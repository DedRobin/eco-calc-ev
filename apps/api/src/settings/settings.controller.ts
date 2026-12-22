import { Body, Controller, Get, Patch } from "@nestjs/common";
import { SettingsService } from "./settings.service";
import { UpdateSettingsDto } from "./dto/update-settings.dto";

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
