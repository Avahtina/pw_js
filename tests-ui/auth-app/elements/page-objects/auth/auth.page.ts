import { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import { Block, Button, Input } from 'base/locators';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

export class AuthPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  browserContext: BrowserContext;

  constructor(page: Page, context: BrowserContext, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.browserContext = context;
    this.base = new BaseElement(page);
  }

  get welcomeHeaderBlock(): Block {
    return this.base.h2HeaderBlock('Welcome to School 21');
  }

  get enterCodeHeaderBlock(): Block {
    return this.base.h2HeaderBlock('Enter a code');
  }

  get restoreYourPasswordHeaderBlock(): Block {
    return this.base.h2HeaderBlock('Restore your password');
  }

  get firstStepHeaderBlock(): Block {
    return this.base.h2HeaderBlock('First step');
  }

  get secondStepHeaderBlock(): Block {
    return this.base.h2HeaderBlock('Second step');
  }

  get thirdStepHeaderBlock(): Block {
    return this.base.h2HeaderBlock('Third step');
  }

  // TODO Необходимо добавить data-testid
  get otpCode(): Block {
    return new Block(this.page.locator('[class="jss34"]').last(), 'OTP Code');
  }

  get usernameField(): Input {
    return new Input(this.page.locator('[name="username"]'), 'Login');
  }

  get passwordField(): Input {
    return new Input(this.page.locator('[name="password"]'), 'Password');
  }

  get totpField(): Input {
    return new Input(this.page.locator('[name="totp"]'), 'TOTP');
  }

  get otpField(): Input {
    return new Input(this.page.locator('[name="otp"]'), 'OTP');
  }

  get newPasswordField(): Input {
    return new Input(this.page.locator('[name="password-new"]'), 'New password');
  }

  get confirmPasswordField(): Input {
    return new Input(this.page.locator('[name="password-confirm"]'), 'Confirm password');
  }

  get logInButton(): Button {
    return new Button(this.page.locator('button:has-text("Log in")'), 'Log in');
  }

  get loginButton(): Button {
    return new Button(this.page.locator('button:has-text("Login")'), 'Login');
  }

  get showCodeButton(): Button {
    return new Button(this.page.locator('button:has-text("Show code")'), 'Show code');
  }

  get nextStepButton(): Button {
    return new Button(this.page.locator('button:has-text("Next step")'), 'Next step');
  }

  get nextButton(): Button {
    return new Button(this.page.locator('button:has-text("Next")'), 'Next');
  }

  get sendLetterButton(): Button {
    return new Button(this.page.locator('button:has-text("Send a letter")'), 'Send a letter');
  }

  get goBackToLoginPageButton(): Button {
    return new Button(this.page.locator(':text("Go back to the login page")'), 'Go back to the login page');
  }

  get forgotYourPasswordLinkButton(): Button {
    return new Button(this.page.locator('[href]:has-text("Forgot your password?")'), 'Forgot your password?');
  }

  get doneButton(): Button {
    return new Button(this.page.locator('[type="submit"]'), 'Подтвердить');
  }

  async setAuthCookieContext(apiContext: APIRequestContext): Promise<void> {
    const storageState = await apiContext.storageState();
    await this.browserContext.addCookies(storageState.cookies);
  }

  async openAuth(): Promise<void> {
    await this.open(`${this.baseURL}`);
  }
}
