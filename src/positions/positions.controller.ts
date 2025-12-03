import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Delete,
  Param,
  UseGuards,
  Req,
  UnauthorizedException,
  ParseIntPipe, // 👈 Added this for safety
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PositionsService } from './positions.service';
import type { Request as ExpressRequest } from 'express';

@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  // ✅ GET ALL
  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll() {
    return await this.positionsService.findAll();
  }

  // ✅ CREATE
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Req() req: ExpressRequest,
    @Body() body: { position_code: string; position_name: string },
  ) {
    const { position_code, position_name } = body;

    // 🔍 Debug: Print the user to the console so you see what is happening
    console.log('User making request:', req.user);

    // 🛡️ Safe ID Extraction: Checks for 'userId', 'id', or 'sub'
    const user = req.user as any;
    const userId = user?.userId || user?.id || user?.sub;

    if (!userId) {
      throw new UnauthorizedException(
        'Could not find User ID in token. Check your JWT Strategy.',
      );
    }

    return await this.positionsService.createPositions(
      position_code,
      position_name,
      userId,
    );
  }

  // ✅ UPDATE
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number, // 👈 Auto-converts "1" to number 1
    @Body() data: { position_code?: string; position_name?: string },
  ) {
    const updatedPosition = await this.positionsService.update(id, data);
    return {
      message: 'Position updated successfully',
      position: updatedPosition,
    };
  }

  // ✅ DELETE
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.positionsService.delete(id);
    return {
      message: 'Position deleted successfully.',
    };
  }
}