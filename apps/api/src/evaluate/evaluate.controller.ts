import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { EvaluateRequestDto } from './dto/evaluate.dto';
import { EvaluateService } from './evaluate.service';

@Controller('evaluate')
export class EvaluateController {
  constructor(private readonly evaluateService: EvaluateService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  evaluate(@Body() body: EvaluateRequestDto) {
    return this.evaluateService.evaluateRequest(body);
  }
}
