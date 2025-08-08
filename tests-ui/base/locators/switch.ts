/* eslint-disable @typescript-eslint/no-unused-expressions,playwright/no-conditional-in-test */
import { expect, Locator, test } from '@playwright/test';
import { BaseElement } from './base-element';

export class Switch extends BaseElement {
  constructor(locator: Locator, name: string) {
    super(locator, name);
  }

  getState(): Promise<boolean> {
    return this.locator.locator('input').isChecked();
  }

  async click(state?: boolean): Promise<void> {
    await test.step(`Нажать на переключатель [${this.name}]`, async () => {
      await this.locator.click();
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions,playwright/no-conditional-in-test
      state ? expect(await this.getState()).toEqual(state) : false;
    });
  }

  async clickWithExpect(state?: boolean): Promise<void> {
    await test.step(
      `Нажать на переключатель [${this.name}]`,
      async () => {
        await this.locator.click();

        const page = this.locator.page();
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions,playwright/no-wait-for-timeout
        await Promise.all([page.waitForTimeout(300), page.waitForResponse('**/api/**')]);
        state ? expect(await this.getState()).toEqual(state) : false;
      },
      { box: true },
    );
  }
}
