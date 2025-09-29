import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button } from '../../locators';


export class DialogElement extends BasePage {
    protected modal: Locator;
  
    constructor(page: Page) {
      super(page);
      this.modal = this.page.locator('[role="dialog"], [role="presentation"]').last();
    }
  
    get block(): Block {
      return new Block(this.modal, 'Модальное окно');
    }

    get okButton(): Button {
        return new Button(this.modal.getByTestId('Button.Ok'), 'Кнопка подтверждения');
    }
    
    get cancelButton(): Button {
        return new Button(this.modal.getByTestId('Button.Cancel'), 'Кнопка отмены');
    }

    get headerBlock(): Block {
        return new Block(this.modal.locator('h3'), "Заголовок модального окна");
    }

    getText(text: string): Block {
        return new Block(this.modal.getByText(text), "Текст плашки");
    }
}
