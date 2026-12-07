import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export const ADVANCED_SEARCH_SORTS = [
  "recientes",
  "precio_asc",
  "precio_desc",
  "nombre_asc",
  "nombre_desc",
] as const;

export type AdvancedSearchSort = (typeof ADVANCED_SEARCH_SORTS)[number];

export class AdvancedSearchDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceMax?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stockMin?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === "boolean") {
      return value;
    }
    if (value === "true") {
      return true;
    }
    if (value === "false") {
      return false;
    }
    return value;
  })
  @IsBoolean()
  inStock?: boolean;

  @IsOptional()
  @IsString()
  attrs?: string;

  @IsOptional()
  @IsIn(ADVANCED_SEARCH_SORTS)
  sort?: AdvancedSearchSort;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number;
}
