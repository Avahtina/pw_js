import { Locator, test } from '@playwright/test';
import { BaseElement } from './base-element';

export class Select extends BaseElement {
  constructor(locator: Locator, name: string) {
    super(locator, name);
  }

  async expandOptions(): Promise<void> {
    await test.step(`Раскрыть список [${this.name}]`, async () => {
      await this.locator.click();
    });
  }

  async chooseOption(option: string): Promise<void> {
    // ToDo - разобраться с аналитикой по поводу дублей в некоторых списках (выбор проектов)
    await test.step(`Выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.nth(0).click();
      await this.locator.page().getByRole('listbox').locator(`:text-is("${option}")`).nth(0).click();
    });
  }

  async findAndChooseOption(option: string): Promise<void> {
    await test.step(`Найти и выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.locator('input').fill(option);
      await this.locator.page().getByRole('listbox').locator(`:text-is("${option}")`).click();
    });
  }

  async fillAndChooseOption(option: string): Promise<void> {
    await test.step(`Ввести и выбрать в списке [${this.name}] значение ${option}`, async () => {
      await this.locator.locator('input').fill(option);
      await this.locator.page().keyboard.press('Enter');
    });
  }

  async fillAndChooseFirstOption(option: string): Promise<void> {
    await test.step(`Ввести ${option} и выбрать первое значение в списке [${this.name}]`, async () => {
      await this.locator.locator('input').fill(option);
      await this.locator.page().getByRole('listbox').first().click();
    });
  }
}
