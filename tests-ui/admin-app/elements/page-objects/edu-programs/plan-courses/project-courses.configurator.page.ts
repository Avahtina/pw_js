import { CoursesConfiguratorPage } from './courses.configurator.page';
import { Page } from '@playwright/test';
import { Button, Input, Select, Switch } from '../../../../../base/locators';

export class CoursesSetPage extends CoursesConfiguratorPage {
  constructor(page: Page, baseURL: string) {
    super(page, baseURL);
  }

  tubRulesButton(rule: 'performing' | 'checked' | 'team'): Button {
    return new Button(this.page.getByTestId(`PlanConfigurator.Tabs.${rule}`), `Вкладка на странице "${rule}"`);
  }

  getTeamLocationSelect(): Select {
    return new Select(this.page.getByTestId('PlanConfigurator.TeamLocation'), '');
  }

  getTeamCreateOptionSelect(): Select {
    return new Select(this.page.getByTestId('PlanConfigurator.TeamCreateOption'), '');
  }

  getTeamAmountMinInput(): Input {
    return new Input(this.page.locator('[data-testid="PlanConfigurator.TeamAmountMinButton"] input'), '');
  }

  getTeamAmountMaxInput(): Input {
    return new Input(this.page.locator('[data-testid="PlanConfigurator.TeamAmountMaxButton"] input'), '');
  }

  getSurrenderDaysInput(): Input {
    return new Input(this.page.locator('[data-testid="PlanConfigurator.SurrenderDaysInput"] input'), '');
  }

  getEnableSurrenderSwitch(): Switch {
    return new Switch(this.page.getByTestId('PlanConfigurator.EnableSurrenderSwitch'), '');
  }

  async openProjectConfiguratorPage(idCourse: string, typeTubs: 'performing' | 'checked'): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global/course-project/${idCourse}/${typeTubs}`);
  }

  async openGroupProjectConfiguratorPage(idCourse: string, typeTubs: 'performing' | 'checked' | 'team'): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global/course-group-project/${idCourse}/${typeTubs}`);
  }
}
