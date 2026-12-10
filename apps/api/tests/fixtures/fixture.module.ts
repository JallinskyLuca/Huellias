import { Module, Controller, Post, Get, Body, Param } from "@nestjs/common";
import {
  ApiProperty,
  ApiTags,
  ApiCreatedResponse,
  ApiBadRequestResponse,
} from "@nestjs/swagger";
import { IsString, Length } from "class-validator";
import { AppModule } from "../../src/app.module.js";
import { parseEnvironment } from "../../src/config/environment.js";
import { ApiError } from "../../src/common/api-error.js";

export class FixtureDto {
  @ApiProperty({ minLength: 2, maxLength: 40 })
  @IsString()
  @Length(2, 40)
  name!: string;
}
@ApiTags("Solo pruebas")
@Controller("fixtures")
class FixtureController {
  @Post()
  @ApiCreatedResponse({ type: FixtureDto })
  @ApiBadRequestResponse({ type: ApiError })
  validate(@Body() data: FixtureDto): FixtureDto {
    return data;
  }
  @Get("records/:id")
  record(@Param("id") id: string) {
    return { id };
  }
  @Get("failure")
  fail(): never {
    throw new Error("secret-internal-detail@example.com");
  }
}
@Module({
  imports: [AppModule.register(parseEnvironment({ NODE_ENV: "test" }))],
  controllers: [FixtureController],
})
export class FixtureModule {}
