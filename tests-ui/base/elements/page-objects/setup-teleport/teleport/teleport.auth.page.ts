import { Page } from '@playwright/test';
import { BasePage } from '../../base-page';
import { Button, Input } from '../../../../locators';
import { BaseElement } from '../../../page-elements';

export class TeleportAuthPage extends BasePage {
  base: BaseElement;

  constructor(page: Page) {
    super(page);
    this.base = new BaseElement(page);
  }

  get ssoButton(): Button {
    return new Button(this.page.getByTestId('sso-list'), 'Edutoria SSO');
  }

  get usernameField(): Input {
    return new Input(this.page.locator('[id="username"]'), 'Поле логина');
  }

  get passwordField(): Input {
    return new Input(this.page.locator('[id="password"]'), 'Поле пароля');
  }

  get loginButton(): Button {
    return new Button(this.page.locator('[id="kc-login"]'), 'Вход');
  }

  async openTeleportAuth(): Promise<void> {
    await this.open('https://teleport.edu-infra.ru/web/login');
  }
}
