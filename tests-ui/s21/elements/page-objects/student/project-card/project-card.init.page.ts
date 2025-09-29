import { BrowserContext, Locator, Page } from '@playwright/test';
import {  Block, Button } from 'base/locators';
import { BasePage } from '../../../../../base/elements/page-objects/base-page';
// import ENV from '../../../../../utils/ENV';
import {BaseElement} from "../../../../../base/elements/s21-elements/base.element";
import { DialogElement } from 'base/elements/s21-elements/dialog.element';

export class ProjectCardInitPage extends BasePage {
    baseURL: string;
    context: BrowserContext;
    base: BaseElement;
    modal: DialogElement;

    constructor(page: Page, context: BrowserContext, baseURL: string) {
        super(page);
        this.baseURL = baseURL;
        this.context = context;
        this.base = new BaseElement(page);
        this.modal = new DialogElement(page);
    }

    get tubAbout(): Button {
        return new Button(this.page.locator('[role="tab"]', { hasText: 'About' }), 'вкладка About');
    }

    get tubTask(): Button {
        return new Button(this.page.locator('[role="tab"]', { hasText: 'Task' }), 'вкладка Task');
    }

    get tubFinished(): Button {
        return new Button(this.page.locator('[role="tab"]', { hasText: 'Reviews' }), 'вкладка Reviews');
    }

    get projectAction(): Locator {
        return this.page.getByTestId(`projectContainer.projectActionsWidget`);
    }

    get projectActionHeader(): Block {
        return new Block(this.projectAction.locator('h4').first(),
        'Заголовок виджета действий проекта');
    }

    projectActionButton(textButton: string): Button {
        return new Button(
            this.projectAction.locator('button', { hasText: textButton }),
            `Кнопка "${textButton}" на карточке виджета`
        );
    }

    async openProjects(): Promise<void> {
        await this.open(`${this.baseURL}/projects`);
    }
}
