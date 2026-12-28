import { Body, Controller, Get, Post } from "@nestjs/common";

import { AuthService } from "./auth.service";
import { Public } from "./decorators/public.decorator";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("register")
  register(@Body() _dto: RegisterDto) {
    // TODO: открытая регистрация, хэш пароля argon2id, выдача пары токенов.
    throw new Error("TODO: POST /auth/register");
  }

  @Public()
  @Post("login")
  login(@Body() _dto: LoginDto) {
    // TODO: проверка пароля, выдача пары токенов, refresh-cookie.
    throw new Error("TODO: POST /auth/login");
  }

  @Public()
  @Post("refresh")
  refresh() {
    // TODO: прочитать refresh-cookie, ротация с familyId, reuse detection,
    //       новый access-токен и новая refresh-cookie.
    throw new Error("TODO: POST /auth/refresh");
  }

  @Public()
  @Post("logout")
  logout() {
    // TODO: отозвать семейство refresh-токенов, очистить cookie.
    throw new Error("TODO: POST /auth/logout");
  }

  @Get("me")
  me() {
    // TODO: текущий пользователь по userId из access-токена.
    throw new Error("TODO: GET /auth/me");
  }
}
