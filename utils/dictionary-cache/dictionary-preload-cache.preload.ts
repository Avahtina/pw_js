/* eslint-disable @typescript-eslint/explicit-function-return-type,@typescript-eslint/no-unsafe-argument */
import { join } from 'path';
import { readFile } from 'fs/promises';
import { writeFileSync } from 'node:fs';

import { AUTH_DATA } from '../data';
import { DictionaryCache } from './dictionary-cache';
import { expect, test } from '../../tests-api/fixtures/api.fixtures';
import { OrganizationHierarchyType } from '../graphql/generated/schema.generated';

test('Загрузка справочников', async ({ apiHelper }) => {
  await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
  const dictionaries = {
    Subjects: () => apiHelper.systemAdmin.getSubjects([OrganizationHierarchyType.GLOBAL]),
    GitlabDockerImagesForAutoQA: () => apiHelper.systemAdmin.getGitlabDockerImagesForAutoQA(),
  };

  await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
  Object.assign(dictionaries, {
    AcademicYears: () => apiHelper.businessAdmin.getAcademicYears(),
    CoalitionBackgrounds: () => apiHelper.businessAdmin.getCoalitionBackgrounds(),
    CoalitionMasterAvatars: () => apiHelper.businessAdmin.getCoalitionMasterAvatars(),
  });

  const keys = Object.keys(dictionaries);
  expect(new Set(keys).size, `Дубликаты ключей: ${keys.filter((k, i) => keys.indexOf(k) !== i)}`).toBe(keys.length);

  const cache = new DictionaryCache();
  const data = Object.fromEntries(await Promise.all(Object.entries(dictionaries).map(async ([k, v]) => [k, cache.set(k, await v())])));

  const filePath = join(__dirname, '../data/dictionaries.json');
  writeFileSync(filePath, JSON.stringify(data, null, 2));

  const fileData = JSON.parse(await readFile(filePath, 'utf8'));
  const empty = Object.keys(fileData).filter((k) => Array.isArray(fileData[k]) && !fileData[k].length);

  expect(empty, `Пустые справочники: ${empty}`).toEqual([]);
  console.log(`Справочники сохранены: ${filePath}`);
});
