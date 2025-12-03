import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async findAll() {
    const [rows] = await this.pool().execute('SELECT * FROM positions');
    return rows;
  }
  
  async getAll() {
    return this.findAll();
  }

  async delete(id: number) {
    const [result] = await this.pool().execute<OkPacket>(
      // 👇 CHANGED 'position_id' TO 'id'
      'DELETE FROM positions WHERE id = ?',
      [id],
    );
    
    if ((result as any).affectedRows === 0) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }
  }

  async createPositions(
    position_code: string,
    position_name: string,
    userId: number, 
  ) {
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO positions (position_code, position_name, user_id) VALUES (?, ?, ?)',
      [position_code, position_name, userId ?? null],
    );
    return {
      id: (result as any).insertId, // Returns standard 'id'
      position_code,
      position_name,
      user_id: userId,
    };
  }

  // ✅ FIX: Changed 'position_id' to 'id' here
  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM positions WHERE id = ?', 
      [id],
    );
    return rows[0];
  }

  // ✅ FIX: Changed 'position_id' to 'id' here as well
  async update(
    id: number,
    data: { position_code?: string; position_name?: string },
  ) {
    // 1. Check if it exists first
    const existing = await this.findById(id);
    if (!existing) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }

    const position_code = data.position_code ?? existing.position_code;
    const position_name = data.position_name ?? existing.position_name;

    const [result]: any = await this.pool().execute(
      'UPDATE positions SET position_code = ?, position_name = ? WHERE id = ?',
      [position_code, position_name, id],
    );

    if (result.affectedRows === 0) {
      throw new Error(`Position with ID ${id} not found`);
    }

    return { id, position_code, position_name };
  }
}