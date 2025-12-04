import { Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button, Input } from '../../locators';

export class BaseElement extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get saveButton(): Button {
    return new Button(this.page.locator('button:has-text("Сохранить")'), 'Сохранить');
  }

  get filterBlock(): Block {
    return new Block(this.page.getByTestId('uiKit.filter'), 'Строка поиска');
  }

  get filterAdditionalButton(): Button {
    return new Button(this.filterBlock.getLocator.locator('button:has-text("Фильтр")'), 'Фильтр');
  }

  get filterSearchBarField(): Input {
    return new Input(this.filterBlock.getLocator.getByTestId('uiKit.filter.searchBar').locator('input'), 'Найти');
  }

  get filterAdditionalContainerBlock(): Block {
    return new Block(this.filterBlock.getLocator.getByTestId('uiKit.filter.container'), 'Перечень доступных фильтров');
  }

  pageHeaderBlock(text: string): Block {
    return new Block(this.page.locator('[data-testid*="PageHeader.Title"]').getByText(text), `Заголовок страницы «${text}»`);
  }

  h2HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h2:has-text("${text}")`), `Заголовок H2 «${text}»`);
  }

  toastMessageBlock(text: string): Block {
    return new Block(this.page.getByTestId('Snackbar.Toast.Message.title').getByText(text), `Тост «${text}»`);
  }
}
