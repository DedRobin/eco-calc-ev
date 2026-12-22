export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// TODO: обёртка над fetch (ARCHITECTURE.md, раздел 3):
// — подставлять access-токен из token-store в Authorization: Bearer;
// — credentials: 'include' для запросов с refresh-cookie;
// — при 401: один общий silent refresh (POST /auth/refresh), параллельные запросы
//   ждут один промис, затем повтор исходного запроса;
// — при неудачном refresh: очистка токена и редирект на /login;
// — разбор тела ошибки { statusCode, message, error }.
export const apiClient = <T>(
  _path: string,
  _options?: RequestInit,
): Promise<T> => {
  throw new Error("TODO: apiClient");
};
