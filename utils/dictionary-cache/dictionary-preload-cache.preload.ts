// ToDo кэш необходимо настроить во время 2ой итерации и внедрить по готовности справочников так как сейчас они реализовны хардкодом
// import * as fs from 'fs';
// import * as path from 'path';
// import { DictionaryCache } from './dictionary-cache';
// import { CreedsData } from '../data';
// import { AllApiHelper } from '../helpers';
// import ENV from '../ENV';
// import { expect, test } from '../../tests-ui/fixtures/base.fixtures';
//
// test('Загрузка справочников', async ({ request }) => {
//   const dictionaryCache = new DictionaryCache();
//   const bffApi = new AllApiHelper(ENV.BFF_URL, request);
//
//   await bffApi.auth.login({
//     email: CreedsData.SUPER_ADMIN.username,
//     password: CreedsData.SUPER_ADMIN.password,
//   });
//
//   const dictionaryEntries: [string, () => Promise<any>][] = [
//     ['CourseTypeList', () => bffApi.dictionaryApi.getDictionaryCourseTypeList()],
//     ['CourseLanguageList', () => bffApi.dictionaryApi.getDictionaryCourseLanguageList()],
//     ['StructureType', () => bffApi.dictionaryApi.getStructureType()],
//     ['CategoryProduct', () => bffApi.dictionaryApi.getCategoryProductItemList()],
//     ['EduDocuments', () => bffApi.dictionaryApi.getEducationDocument()],
//     ['NodeType', () => bffApi.dictionaryApi.getNodeType()],
//     ['StructureStatus', () => bffApi.dictionaryApi.getStructureStatus()],
//     ['ProductKindList', () => bffApi.dictionaryApi.getDictionaryProductKindList()],
//     ['DictionaryFinalScoreType', () => bffApi.dictionaryApi.getDictionaryFinalScoreType()],
//     ['GroupStatuses', () => bffApi.actor.getGroupStatuses()],
//     ['GroupStudyDurations', () => bffApi.actor.getGroupStudyDurations()],
//     ['ManagerType', () => bffApi.actor.getManagerType()],
//     ['StudentStatuses', () => bffApi.actor.getStudentStatuses()],
//     ['GradeScales', () => bffApi.dictionaryApi.getGradeScales()],
//     ['FinalGradeScales', () => bffApi.finalGradeSettings.getFinalGradeScales()],
//   ];
//
//   // Проверка на дубликаты
//   const seen = new Set<string>();
//   const duplicateKeys: string[] = [];
//
//   for (const [key] of dictionaryEntries) {
//     if (seen.has(key)) {
//       duplicateKeys.push(key);
//     } else {
//       seen.add(key);
//     }
//   }
//
//   expect(duplicateKeys.length, `Обнаружены дублирующиеся ключи в dictionaryMap: ${duplicateKeys.join(', ')}`).toBe(0);
//
//   const dictionaryMap = Object.fromEntries(dictionaryEntries);
//
//   const data: Record<string, any> = {};
//   for (const [key, getter] of Object.entries(dictionaryMap)) {
//     data[key] = dictionaryCache.set(key, await getter());
//   }
//
//   const filePath = path.resolve(__dirname, '../data/dictionaries.json');
//   fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
//   console.log(`Справочники успешно сохранены в файл: ${filePath}`);
//
//   expect(fs.existsSync(filePath), `Файл не найден: ${filePath}`).toBe(true);
//
//   const fileContent = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
//
//   const emptyKeys = Object.entries(fileContent)
//     .filter(([, value]) => Array.isArray(value) && value.length === 0)
//     .map(([key]) => key);
//
//   expect(emptyKeys.length, `Следующие справочники пусты: ${emptyKeys.join(', ')}`).toBe(0);
// });
