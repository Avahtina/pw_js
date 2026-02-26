import { Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button, Input } from '../../locators';

export class BaseElement extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get backButton(): Button {
    return new Button(this.page.getByTestId('Header.Button.Back'), 'Вернуться назад');
  }

  get saveButton(): Button {
    return new Button(this.page.locator('button:has-text("Сохранить")'), 'Сохранить');
  }

  get filterBlock(): Block {
    return new Block(this.page.getByTestId('uiKit.filter').first(), 'Строка поиска');
  }

  get progressBarBlock(): Block {
    return new Block(this.page.getByRole('progressbar'), 'Иконка загрузки формы');
  }

  get filterAdditionalButton(): Button {
    return new Button(this.filterBlock.getLocator.locator('button:has-text("Фильтр")'), 'Фильтр');
  }

  get filterSearchBarField(): Input {
    return new Input(this.filterBlock.getLocator.getByTestId('uiKit.filter.searchBar').locator('input'), 'Найти');
  }

  get filterResetButton(): Button {
    return new Button(this.filterBlock.getLocator.getByTestId('uiKit.filter.resetButton'), 'Сбросить фильтр');
  }

  get filterActiveIconBlock(): Block {
    return new Block(this.filterBlock.getLocator.locator('#uiKit-tuneActiveIcon'), 'Индикатор наличия фильтров');
  }

  get filterAdditionalContainerBlock(): Block {
    return new Block(this.filterBlock.getLocator.getByTestId('uiKit.filter.container'), 'Перечень доступных фильтров');
  }

  get emptyResultBlock(): Block {
    return new Block(this.page.getByTestId('Components.Empty'), 'Ничего не найдено');
  }

  get emptyResultTitleBlock(): Block {
    return new Block(this.page.locator('[data-testid*="Components.Empty.Title"]'), 'Ничего не найдено');
  }

  pageHeaderBlock(text: string): Block {
    return new Block(this.page.locator('[data-testid*="PageHeader.Title"]').getByText(text), `Заголовок страницы «${text}»`);
  }

  h2HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h2:has-text("${text}")`), `Заголовок H2 «${text}»`);
  }

  toastBlock(text: string): Block {
    return new Block(this.page.locator(`[data-testid="Snackbar.Toast.Message"]:has-text("${text}")`).last(), `Тост «${text}»`);
  }

  toastCloseButton(text: string): Button {
    return new Button(this.toastBlock(text).getLocator.getByTestId('Snackbar.Toast.Message.closeButton'), `Закрыть тост «${text}»`);
  }
}
