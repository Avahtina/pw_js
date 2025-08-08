import { test as base, TestInfo } from '@playwright/test';
import { TestItHelper } from '../../../utils/helpers/testit.helper';

interface BaseFixtures {
  testIt: null;
}

export const test = base.extend<BaseFixtures>({
  testIt: [
    async ({}, use: (value: null) => Promise<void>, testInfo: TestInfo): Promise<void> => {
      // Устанавливаем наименование продукта для TestIt
      await TestItHelper.setNameSpace('Platform E2E tests');

      // Устанавливаем наименование тест-сьюта для TestIt, используя заголовок «describe»
      await TestItHelper.setClassName(testInfo.titlePath[1]);

      // Устанавливаем внешний ID для TestIt, используя заголовок теста
      await TestItHelper.setWorkItemIds(testInfo.title);

      await use(null);
    },
    { auto: true },
  ],
});

export { expect } from '../../../utils/extensions/expect';
