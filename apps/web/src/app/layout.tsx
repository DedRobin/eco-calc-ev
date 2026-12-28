import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "eco-calc-ev",
  description: "Статистика поездок на электромобиле",
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="ru">
    <body>
      <Providers>{children}</Providers>
    </body>
  </html>
);

export default RootLayout;
