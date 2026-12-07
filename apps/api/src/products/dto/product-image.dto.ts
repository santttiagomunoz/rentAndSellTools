import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

export class ProductImageDto {
  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  orden?: number;
}
