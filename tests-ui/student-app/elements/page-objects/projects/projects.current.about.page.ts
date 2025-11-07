import { Block, Button, MoreActions } from 'base/locators';
import { ProjectsInitPage } from './projects.init.page';

export class ProjectsCurrentAboutPage extends ProjectsInitPage {
  get projectAction(): MoreActions {
    return new MoreActions(this.page.getByTestId(`projectContainer.projectActionsWidget`), 'Продукт');
  }

  get projectActionHeader(): Block {
    return new Block(this.projectAction.getLocator.locator('h4').first(), 'Заголовок виджета действий проекта');
  }

  get openGitlabButton(): Button {
    return this.projectActionButton('Open GitLab');
  }

  get finishButton(): Button {
    return this.projectActionButton('Finish the project');
  }

  get giveUpButton(): Button {
    return new Button(this.projectAction.getLocator.locator('button', { hasText: 'Give up' }), 'Кнопка сдаться');
  }

  projectActionButton(textButton: string): Button {
    return new Button(this.projectAction.getLocator.locator('button', { hasText: textButton }), `Кнопка "${textButton}" на карточке виджета`);
  }
}
