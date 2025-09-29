import { BrowserContext, Page } from '@playwright/test';
import { Button } from 'base/locators';
import {BaseElement} from "../../../../../base/elements/s21-elements/base.element";
import { ProjectCardInitPage } from './project-card.init.page';


export class ProjectCardAboutPage extends ProjectCardInitPage {
    context: BrowserContext;
    base: BaseElement;

    constructor(page: Page, context: BrowserContext, baseURL: string) {
        super(page, context, baseURL);
        this.context = context;
        this.base = new BaseElement(page);
    }

    get openGitlabButton(): Button{
        return this.projectActionButton("Open GitLab");
    }

    get finishButton(): Button{
        return this.projectActionButton("Finish the project");
    }

    get giveUpButton(): Button{
        return new Button(this.projectAction.locator('button', { hasText: "Give up" }),"Кнопка сдаться");
    }
}
