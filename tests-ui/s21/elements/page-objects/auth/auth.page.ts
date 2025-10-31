import { BrowserContext, Page } from '@playwright/test';
import { Block, Input, Button } from 'base/locators';
import { BasePage } from '../../../../base/elements/page-objects/base-page';
import { BaseElement } from '../../../../base/elements/s21-elements/base.element';

export class AuthPage extends BasePage {
  baseURL: string;
  context: BrowserContext;
  base: BaseElement;

  constructor(page: Page, context: BrowserContext, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.context = context;
    this.base = new BaseElement(page);
  }

  get welcomeHeaderBlock(): Block {
    return this.base.h2HeaderBlock('Welcome to School 21');
  }

  get usernameField(): Input {
    return new Input(this.page.locator('[name="username"]'), 'Юзернейм');
  }

  get passwordField(): Input {
    return new Input(this.page.locator('[name="password"]'), 'Пароль');
  }

  get loginButton(): Button {
    return new Button(this.page.locator('button:has-text("Log in")'), 'Логин');
  }

  get doneButton(): Button {
    return new Button(this.page.locator('[type="submit"]'), 'Кнопка Done');
  }

  get otpField(): Input {
    return new Input(this.page.locator('[name="otp"]'), 'OTP ввод');
  }

  async openAuth(): Promise<void> {
    await this.open(`${this.baseURL}`);
  }
}
