import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Button, Input } from '@ui/base/locators';

export class AwardListDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get awardListHeaderBlock(): Block {
    return this.headerBlock('Награждение по списку');
  }

  get checkButton(): Button {
    return new Button(this.drawer.locator('button').getByText('Проверить'), 'Проверить');
  }

  get giveAwardButton(): Button {
    return new Button(this.drawer.locator('button').getByText('Выбрать награду'), 'Выбрать награду');
  }

  get studentLoginField(): Input {
    return new Input(this.drawer.getByPlaceholder('Введите логины участников'), 'Введите логины участников');
  }
}
