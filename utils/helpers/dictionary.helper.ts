import * as fs from 'fs';
import * as path from 'path';
import * as Model from '../../tests-api/models';
import { ProductKindEnum } from '../enums';

export class DictionaryHelper {
  static async get<T>(key: string): T[] {
    const filePath = path.resolve(__dirname, '../data/dictionaries.json');

    if (!fs.existsSync(filePath)) {
      throw new Error(`Файл со справочниками не найден: ${filePath}`);
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    return data[key] || Error(`Данный справочник ${key} отсутствует`);
  }
}
