import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ApiError {
  @ApiProperty({ example: 400 }) statusCode!: number;
  @ApiProperty({ example: "VALIDATION_ERROR" }) code!: string;
  @ApiProperty({ example: "Revisá los campos enviados." }) message!: string;
  @ApiProperty({ format: "uuid" }) requestId!: string;
  @ApiProperty({ format: "date-time" }) timestamp!: string;
  @ApiPropertyOptional({ type: [String], example: ["name"] }) fields?: string[];
}
