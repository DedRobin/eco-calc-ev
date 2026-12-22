"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export const Providers = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient());

  // TODO: defaults QueryClient (staleTime, retry) и провайдер состояния аутентификации.
  // TODO: при старте — silent refresh для восстановления access-токена в памяти.

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
