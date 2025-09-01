import { Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button, Input } from '../../locators';

//ToDo разобрать и удалит ненужные методы
export class BaseElement extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get addButton(): Button {
    return new Button(this.page.locator('button:has-text("Добавить")'), 'Добавить');
  }

  get resetFilterButton(): Button {
    return new Button(this.page.locator('button:has-text("Сбросить фильтры")'), 'Сбросить фильтры');
  }

  get searchByTitleField(): Input {
    return new Input(this.page.getByPlaceholder('Начните вводить название...'), 'Начните вводить название...');
  }

  get lastNameField(): Input {
    return new Input(this.page.locator('[name="lastName"]'), 'Фамилия');
  }

  get firstNameField(): Input {
    return new Input(this.page.locator('[name="firstName"]'), 'Имя');
  }

  get middleNameField(): Input {
    return new Input(this.page.locator('[name="middleName"]'), 'Отчество');
  }

  get headingBlock(): Block {
    return new Block(this.page.locator(`[data-testid="heading"]`), `Шапка страницы`);
  }

  get breadcrumbsBlock(): Block {
    return new Block(this.page.locator(`[data-testid="breadcrumbs"]`), `Хлебные крошки`);
  }

  headingTitleBlock(text: string): Block {
    return new Block(this.headingBlock.getLocator.getByTestId('title').getByText(text), `Заголовок «${text}»`);
  }

  headingSubTitleBlock(text: string): Block {
    return new Block(this.headingBlock.getLocator.getByTestId('subtitle').getByText(text), `Подзаголовок «${text}»`);
  }

  headingAlertBlock(text: string): Block {
    return new Block(this.headingBlock.getLocator.locator(`[role="alert"]:has-text("${text}")`), `Уведомление «${text}»`);
  }

  headerBlock(text: string): Block {
    return new Block(this.page.locator(`header:has-text("${text}")`), `Заголовок «${text}»`);
  }

  h1HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h1:has-text("${text}")`), `Заголовок «${text}»`);
  }

  h2HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h2:has-text("${text}")`).first(), `Заголовок «${text}»`);
  }

  h3HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h3:has-text("${text}")`), `Заголовок «${text}»`);
  }

  h5HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h5:has-text("${text}")`), `Заголовок «${text}»`);
  }

  toastBlock(name: string): Block {
    return new Block(this.page.locator(`[data-testid="toast"]:has-text("${name}")`), `Тост «${name}»`);
  }

  toastCloseButton(name: string): Button {
    return new Button(this.toastBlock(name).getLocator.locator(`button`), `Закрыть тост «${name}»`);
  }

  toastLinkButton(name: string): Button {
    return new Button(this.toastBlock(name).getLocator.locator(`[href]`), `Ссылка в тосте «${name}»`);
  }

  textLabel(text: string): Button {
    return new Button(this.page.getByText(text).first(), `Текст: "${text}"`);
  }

  breadcrumbsButton(name: string): Button {
    return new Button(this.breadcrumbsBlock.getLocator.locator(`:text-is("${name}")`), `Хлебная крошка «${name}»`);
  }

  boxBlock(header: string): Block {
    return new Block(
      this.page
        .getByTestId('box')
        .filter({ has: this.page.locator(`[data-testid="header"]:has-text("${header}")`) })
        .getByTestId('value'),
      'Информационный блок',
    );
  }
}
