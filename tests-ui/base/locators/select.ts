import { Locator, test } from '@playwright/test';
import { BaseElement } from './base-element';

export class Select extends BaseElement {
  constructor(locator: Locator, name: string) {
    super(locator, name);
  }

  async expandOptions(log = true): Promise<void> {
    if (!log) {
      await this.locator.click();
      return;
    }
    await test.step(`Раскрыть список [${this.name}]`, async () => {
      await this.locator.click();
    });
  }

  async chooseOption(option: string): Promise<void> {
    await test.step(`Выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.click();
      await this.locator.page().locator(`[role="listbox"] >> :text-is('${option}')`).click();
    });
  }

  async findAndChooseOption(option: string): Promise<void> {
    await test.step(`Найти и выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.locator('input').fill(option);
      await this.locator.page().locator(`[role="listbox"] >> :text-is('${option}')`).click();
    });
  }

  async fillAndChooseOption(option: string): Promise<void> {
    await test.step(`Ввести и выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.locator('input').fill(option);
      await this.locator.page().keyboard.press('Enter');
    });
  }
}
