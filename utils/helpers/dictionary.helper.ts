import { readFile } from 'fs/promises';
import { join } from 'path';

export class DictionaryHelper {
  private static readonly DATA_PATH = join(__dirname, '../data/dictionaries.json');

  private static async get<T>(key: string): Promise<T[]> {
    try {
      const data = JSON.parse(await readFile(this.DATA_PATH, 'utf-8'));

      if (!(key in data)) {
        throw new Error(`Данный справочник ${key} отсутствует`);
      }

      return data[key] as T[];
    } catch (error) {
      throw new Error(`Файл со справочниками не найден: ${this.DATA_PATH} - ${error}`);
    }
  }

  async getSubjects(): Promise<{ id: string; name: string }[]> {
    return DictionaryHelper.get('Subjects');
  }

  async getGitlabDockerImagesForAutoQA(): Promise<{ id: string; name: string }[]> {
    return DictionaryHelper.get('GitlabDockerImagesForAutoQA');
  }

  async getAcademicYears(): Promise<{ id: string; name: string }[]> {
    return DictionaryHelper.get('AcademicYears');
  }

  async getCoalitionBackgrounds(): Promise<{ id: number; smallImg: string }[]> {
    return DictionaryHelper.get('CoalitionBackgrounds');
  }

  async getCoalitionMasterAvatars(): Promise<{ id: number; imgUrl: string }[]> {
    return DictionaryHelper.get('CoalitionMasterAvatars');
  }
}
