import { BrowserContext, Locator, Page } from '@playwright/test';
import { Button } from 'base/locators';
import { BasePage } from '../../../../../base/elements/page-objects/base-page';
// import ENV from '../../../../../utils/ENV';
import {BaseElement} from "../../../../../base/elements/s21-elements/base.element";
import { GraphQLClient } from 'graphql-request';

const client = new GraphQLClient('/graphql', {
  customFetch: (url, options) => myRequestContext.fetch(url, options)
});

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


    getProjectCardByTitle(title: string): Locator {
        return this.page
            .getByTestId('projectCard.container')
            .filter({
                has: this.page
                    .getByTestId('projectCard.container.title')
                    .getByText(title)
            });
    }
    
    async openProjects(): Promise<void> {
        await this.open(`${this.baseURL}/projects`);
    }
}
