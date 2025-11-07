import { Page } from '@playwright/test';
import { Button, Input } from 'base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

export class DashboardPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get tubRecommended(): Button {
    return new Button(this.page.locator('[role="tab"]', { hasText: 'Recommended' }), 'вкладка Recommended');
  }

  get tubInvitations(): Button {
    return new Button(this.page.locator('[role="tab"]', { hasText: 'Current' }), 'вкладка Invitations');
  }

  get tubFinished(): Button {
    return new Button(this.page.locator('[role="tab"]', { hasText: 'Finished' }), 'вкладка Finished');
  }

  get tubCodeReview(): Button {
    return new Button(this.page.locator('[role="tab"]', { hasText: 'Code Review' }), 'вкладка CodeReview');
  }

  get passwordField(): Input {
    return new Input(this.page.locator('[name="password"]'), 'Пароль');
  }

  async openProject(goalId: string): Promise<void> {
    await this.open(`${this.baseURL}/project/${goalId}`);
  }
}
