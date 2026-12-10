import { Controller, Get } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiInternalServerErrorResponse,
} from "@nestjs/swagger";
import { ApiError } from "../common/api-error.js";
import { HealthResponse } from "./health.dto.js";

@ApiTags("Sistema")
@Controller("health")
export class HealthController {
  @Get()
  @ApiOperation({
    summary: "Comprobar que el proceso HTTP responde",
    description:
      "Verifica únicamente la API. No comprueba una base de datos ni proveedores externos.",
  })
  @ApiOkResponse({ type: HealthResponse })
  @ApiInternalServerErrorResponse({ type: ApiError })
  check(): HealthResponse {
    return new HealthResponse();
  }
}
