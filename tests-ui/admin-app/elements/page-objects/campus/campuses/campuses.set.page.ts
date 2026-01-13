import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';
import { CampusesModal } from '../../../page-elemenst/campus/campuses/modal/campuses.modal';

export class CampusesSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: CampusesModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new CampusesModal(page);
  }

  get newCampusHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый кампус');
  }

  get fullNameField(): Input {
    return new Input(this.page.locator('[name="fullName"]'), 'Полное наименование');
  }

  get shortNameField(): Input {
    return new Input(this.page.locator('[name="shortName"]'), 'Краткое наименование');
  }

  get timeZoneDropdown(): Select {
    return new Select(this.page.locator('[name="timeZone"]'), 'Часовой пояс');
  }

  get examUrlField(): Input {
    return new Input(this.page.locator('[name="examUrl"]'), 'URL экзаменационного приложения кампуса');
  }

  get emailField(): Input {
    return new Input(this.page.locator('[name="email"]'), 'Почта');
  }

  get childCampusRadioButton(): Switch {
    return new Switch(this.page.locator('[data-testid*="childCampus"]').locator('input'), 'Детский кампуc');
  }

  get saveChangeButton(): Button {
    return new Button(this.page.locator('button:has-text("Сохранить изменения")'), 'Сохранить изменения');
  }
}
