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
    // eslint-disable-next-line no-misleading-character-class
    return text.replace(/[\u00A0\u200B\u200C\u200D\uFEFF]/g, ' '); // убирает неразрывный пробел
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

  async dragTo(moveTo: BaseElement): Promise<void> {
    await test.step(
      `Переместить [${this.name}] на место [${moveTo.name}]`,
      async () => {
        const page = this.locator.page();

        // Получаем координаты элементов
        const sourceBox = (await this.locator.boundingBox())!;
        const targetBox = (await moveTo.locator.boundingBox())!;

        // Вычисляем начальную точку (центр исходного элемента)
        const startX = sourceBox.x + sourceBox.width / 2;
        const startY = sourceBox.y + sourceBox.height / 2;

        // Вычисляем конечную точку (центр целевого элемента)
        const endX = targetBox.x + targetBox.width / 2;
        const endY = targetBox.y + targetBox.height / 2;

        // Выполняем перетаскивание
        await this.locator.hover();
        await page.mouse.down();
        await page.mouse.move(startX, startY + 10);
        await page.mouse.move(endX, endY);
        await page.mouse.up();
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
