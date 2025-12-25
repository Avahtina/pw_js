import { Locator, test } from '@playwright/test';
import { BaseElement } from './base-element';

export class Button extends BaseElement {
  constructor(locator: Locator, name: string) {
    super(locator, name);
  }

  async click(): Promise<void> {
    await test.step(
      `Нажать на кнопку [${this.name}]`,
      async () => {
        await this.locator.click();
      },
      { box: true },
    );
  }

  async forceClick(): Promise<void> {
    await test.step(
      `Нажать на кнопку [${this.name}] принудительно`,
      async () => {
        // eslint-disable-next-line playwright/no-force-option
        await this.locator.click({ force: true });
      },
      { box: true },
    );
  }
}
