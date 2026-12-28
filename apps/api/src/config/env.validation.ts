import { plainToInstance } from "class-transformer";
import { IsNotEmpty, IsString, validateSync } from "class-validator";

export class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  ACCESS_TOKEN_TTL!: string;

  @IsString()
  @IsNotEmpty()
  REFRESH_TOKEN_TTL_DAYS!: string;

  @IsString()
  @IsNotEmpty()
  WEB_ORIGIN!: string;
}

export function validate(config: Record<string, unknown>) {
  const instance = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(instance, { skipMissingProperties: false });

  if (errors.length > 0) {
    const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    throw new Error(`Invalid environment variables: ${messages.join("; ")}`);
  }

  return instance;
}
