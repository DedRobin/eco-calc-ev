import { Injectable } from "@nestjs/common";

@Injectable()
export class AuthService {
  // TODO: регистрация и login (argon2id), выдача access JWT (sub = userId, TTL из env).
  // TODO: refresh — случайный opaque-токен, в БД только хэш; ротация в рамках familyId;
  //       повторное использование использованного токена отзывает всё семейство.
  // TODO: logout — отзыв семейства; me — данные пользователя.
  //       Механика — ARCHITECTURE.md, раздел 7.
}
