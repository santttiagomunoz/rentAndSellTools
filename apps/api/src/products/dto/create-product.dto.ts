import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";
import { ProductImageDto } from "./product-image.dto";

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  nombre!: string;

  @IsString()
  descripcionCorta!: string;

  @IsString()
  descripcionLarga!: string;

  @IsNumber()
  @Min(0)
  precio!: number;

  @IsInt()
  @Min(0)
  stock!: number;

  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images?: ProductImageDto[];

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
