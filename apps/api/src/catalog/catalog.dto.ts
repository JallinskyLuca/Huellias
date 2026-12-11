import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateIf,
} from "class-validator";
export class CatalogQuery {
  @ApiPropertyOptional({ enum: ["dog", "cat", "other"] })
  @IsOptional()
  @IsIn(["dog", "cat", "other"])
  species?: "dog" | "cat" | "other";
  @ApiPropertyOptional({
    enum: ["adoptions", "transit", "alerts"],
    default: "adoptions",
  })
  @IsOptional()
  @IsIn(["adoptions", "transit", "alerts"])
  category?: "adoptions" | "transit" | "alerts";
  @ApiPropertyOptional({ minimum: 1, maximum: 10000, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  page?: number;
  @ApiPropertyOptional({ minimum: 1, maximum: 50, default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
  @ApiPropertyOptional({ minimum: -90, maximum: 90 })
  @ValidateIf(
    (o) =>
      o.latitude !== undefined ||
      o.longitude !== undefined ||
      o.radiusMeters !== undefined,
  )
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;
  @ApiPropertyOptional({ minimum: -180, maximum: 180 })
  @ValidateIf(
    (o) =>
      o.latitude !== undefined ||
      o.longitude !== undefined ||
      o.radiusMeters !== undefined,
  )
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
  @ApiPropertyOptional({ minimum: 1, maximum: 50000, default: 5000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50000)
  radiusMeters?: number;
}
export class CatalogItem {
  @ApiProperty({ format: "uuid" }) id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: ["dog", "cat", "other"] }) species!: string;
  @ApiProperty({ minimum: 0 }) ageMonths!: number;
  @ApiProperty({ enum: ["small", "medium", "large"] }) size!: string;
  @ApiProperty({ enum: ["male", "female", "unknown"] }) sex!: string;
  @ApiProperty({ enum: ["adoption", "transit", "lost", "found"] })
  type!: string;
  @ApiProperty() description!: string;
  @ApiProperty() zone!: string;
  @ApiProperty() organizationName!: string;
  @ApiProperty() photoUrl!: string;
  @ApiProperty() isDemo!: boolean;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
  @ApiProperty({
    type: Number,
    nullable: true,
    description:
      "Distancia geográfica en metros, solo si se consultó una ubicación.",
  })
  distanceMeters!: number | null;
}
export class CatalogPage {
  @ApiProperty({ type: [CatalogItem] }) items!: CatalogItem[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
}
