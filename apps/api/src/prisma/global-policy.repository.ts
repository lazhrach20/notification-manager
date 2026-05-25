import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class GlobalPolicyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.globalPolicy.findMany();
  }
}
