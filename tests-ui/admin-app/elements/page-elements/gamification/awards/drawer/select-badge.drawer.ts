import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Switch } from '@ui/base/locators';

export class SelectBadgeDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get selectBadgeHeaderBlock(): Block {
    return this.headerBlock('Выбрать badge');
  }

  get selectButton(): Button {
    return new Button(this.drawer.locator('button:has-text("Выбрать")'), 'Выбрать');
  }

  get searchFiled(): Input {
    return new Input(this.drawer.getByTestId('uiKit.filter.searchBar').locator('input'), 'Поиск по названию');
  }

  get emptyResultBlock(): Block {
    return new Block(this.drawer.getByTestId('Components.Empty'), 'Ничего не найдено');
  }

  itemBlock(title: string): Block {
    return new Block(this.drawer.getByTestId('Containers.Awards.DrawerBadgeSelect.Badge').filter({ hasText: title }), `Бейдж «${title}»`);
  }

  itemCheckbox(title: string): Switch {
    return new Switch(this.itemBlock(title).getLocator.locator('input'), `Бейдж «${title}»: Переключатель`);
  }
}
