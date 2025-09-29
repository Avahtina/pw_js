import { BrowserContext, Page } from '@playwright/test';
import {  Input, Button } from 'base/locators';
import { BasePage } from '../../../../../base/elements/page-objects/base-page';
// import ENV from '../../../../../utils/ENV';
import {BaseElement} from "../../../../../base/elements/s21-elements/base.element";

export class ProjectsInitPage extends BasePage {
    baseURL: string;
    context: BrowserContext;
    base: BaseElement;

    constructor(page: Page, context: BrowserContext, baseURL: string) {
        super(page);
        this.baseURL = baseURL;
        this.context = context;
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
