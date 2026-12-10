import { ApiProperty } from "@nestjs/swagger";

export class HealthResponse {
  @ApiProperty({ enum: ["ok"] }) status = "ok" as const;
  @ApiProperty({ example: "huellia-api" }) service = "huellia-api";
  @ApiProperty({ format: "date-time" }) timestamp = new Date().toISOString();
}
