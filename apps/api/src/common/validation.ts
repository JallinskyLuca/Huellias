import { BadRequestException, ValidationPipe } from "@nestjs/common";

export function validationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    transformOptions: { enableImplicitConversion: false },
    validationError: { target: false, value: false },
    exceptionFactory: (errors) =>
      new BadRequestException({
        code: "VALIDATION_ERROR",
        fields: [...new Set(errors.map((error) => error.property))],
      }),
  });
}
