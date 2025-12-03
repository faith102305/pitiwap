import { Module } from '@nestjs/common';
import { PositionsController } from './positions.controller';
import { PositionsService } from './positions.service';
import { DatabaseModule } from '../database/database.module'; // 👈 Important!

@Module({
  imports: [DatabaseModule], // 👈 Must import DatabaseModule to use the pool
  controllers: [PositionsController],
  providers: [PositionsService],
})
export class PositionsModule {}