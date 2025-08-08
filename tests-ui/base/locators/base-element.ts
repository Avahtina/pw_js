import { Locator, test } from '@playwright/test';

export class BaseElement {
  protected readonly locator: Locator;
  protected readonly name: string;

  constructor(locator: Locator, name: string) {
    this.locator = locator;
    this.name = `${name}`;
  }

  get getLocator(): Locator {
    return this.locator;
  }

  get getName(): string {
    return this.name;
  }

  async getValue(): Promise<string | null> {
    return this.locator.inputValue();
  }

  async getCount(): Promise<number> {
    return this.locator.count();
  }

  async getText(): Promise<string> {
    const text = await this.locator.innerText();
    return text.replace(/\u00A0/g, ' ');
  }

  async hover(): Promise<void> {
    await test.step(
      `Навести курсор на блок [${this.name}]`,
      async () => {
        await this.locator.hover();
      },
      { box: true },
    );
  }

  async setFocus(): Promise<void> {
    return this.locator.click();
  }

  async scrollToElementIfNeeded(): Promise<void> {
    return this.locator.scrollIntoViewIfNeeded();
  }
}
