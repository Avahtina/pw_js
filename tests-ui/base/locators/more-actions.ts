import { test } from '@playwright/test';

import { BaseElement } from './base-element';

export class MoreActions extends BaseElement {
  async chooseOption(option: string): Promise<void> {
    await test.step(`Выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.click();
      await this.locator.page().locator(`[role="tooltip"], [role="menu"]`).getByText(option).click();
    });
  }

  async expandOptions(): Promise<void> {
    await test.step(`Раскрыть список [${this.name}]`, async () => {
      await this.locator.click();
    });
  }
}
