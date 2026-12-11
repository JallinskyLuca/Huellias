import {
  Controller,
  Get,
  Query,
  Param,
  ParseUUIDPipe,
  NotFoundException,
  Header,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiServiceUnavailableResponse,
} from "@nestjs/swagger";
import { CatalogService } from "./catalog.service.js";
import { CatalogQuery, CatalogPage, CatalogItem } from "./catalog.dto.js";
import { ApiError } from "../common/api-error.js";
@ApiTags("Catálogo")
@ApiServiceUnavailableResponse({
  type: ApiError,
  description: "La base o el esquema no están disponibles.",
})
@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}
  @Get()
  @Header("Cache-Control", "no-store")
  @ApiOperation({ summary: "Consultar fichas activas del catálogo" })
  @ApiOkResponse({ type: CatalogPage })
  @ApiBadRequestResponse({ type: ApiError })
  list(@Query() query: CatalogQuery) {
    return this.catalog.list(query);
  }
  @Get(":id")
  @Header("Cache-Control", "no-store")
  @ApiOperation({ summary: "Consultar una ficha activa por UUID" })
  @ApiOkResponse({ type: CatalogItem })
  @ApiBadRequestResponse({ type: ApiError })
  @ApiNotFoundResponse({ type: ApiError })
  async detail(@Param("id", new ParseUUIDPipe()) id: string) {
    const item = await this.catalog.get(id);
    if (!item) throw new NotFoundException();
    return item;
  }
}
