import { Controller, Get, Query } from "@nestjs/common";
import { AdvancedSearchDto } from "./dto/advanced-search.dto";
import { BasicSearchDto } from "./dto/basic-search.dto";
import { SearchService } from "./search.service";

@Controller("search")
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get("basic")
  basic(@Query() query: BasicSearchDto) {
    return this.searchService.basicSearch(query);
  }

  @Get("advanced")
  advanced(@Query() query: AdvancedSearchDto) {
    return this.searchService.advancedSearch(query);
  }
}
