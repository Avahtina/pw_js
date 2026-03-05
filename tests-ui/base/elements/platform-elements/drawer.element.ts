import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button } from '../../locators';

export class DrawerElement extends BasePage {
  protected drawer: Locator;

  constructor(page: Page) {
    super(page);
    this.drawer = this.page.getByRole('presentation');
  }

  get addButton(): Button {
    return new Button(this.drawer.locator('button:has-text("Добавить")'), 'Добавить');
  }

  get checkForDuplicatesButton(): Button {
    return new Button(this.drawer.locator('button:has-text("Проверить на дубли")'), 'Проверить на дубли');
  }

  get saveButton(): Button {
    return new Button(this.drawer.locator('button:has-text("Сохранить")'), 'Сохранить');
  }

  headerBlock(text: string): Block {
    return new Block(this.drawer.locator('h3').getByText(text), `Заголовок «${text}»`);
  }
}
