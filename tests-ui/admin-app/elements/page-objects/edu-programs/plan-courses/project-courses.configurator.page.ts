import { CoursesConfiguratorPage } from './courses.configurator.page';
import { Page } from '@playwright/test';
import { Button, Input, Select, Switch } from '../../../../../base/locators';

export class ProjectCoursesConfiguratorPage extends CoursesConfiguratorPage {
  constructor(page: Page, baseURL: string) {
    super(page, baseURL);
  }

  tabRulesButton(rule: 'performing' | 'checked' | 'team'): Button {
    return new Button(this.page.getByTestId(`PlanConfigurator.Tabs.${rule}`), `Вкладка на странице "${rule}"`);
  }

  getTeamLocationSelect(): Select {
    return new Select(this.page.getByTestId('PlanConfigurator.TeamLocation'), 'Выбор: Вид формирования команды');
  }

  getTeamCreateOptionSelect(): Select {
    return new Select(this.page.getByTestId('PlanConfigurator.TeamCreateOption'), 'Выбор: Локация команды');
  }

  getTeamAmountMinInput(): Input {
    return new Input(
      this.page.locator('[data-testid="PlanConfigurator.TeamAmountMinButton"] input'),
      'Поле ввода минимального количества участников',
    );
  }

  getTeamAmountMaxInput(): Input {
    return new Input(
      this.page.locator('[data-testid="PlanConfigurator.TeamAmountMaxButton"] input'),
      'Поле ввода максимального количества участников',
    );
  }

  getSurrenderDaysInput(): Input {
    return new Input(
      this.page.locator('[data-testid="PlanConfigurator.SurrenderDaysInput"] input'),
      'Поле ввода: Дни на автоматическое расформирование',
    );
  }

  getEnableSurrenderSwitch(): Switch {
    return new Switch(
      this.page.getByTestId('PlanConfigurator.EnableSurrenderSwitch'),
      'Чекбокс: Разрешать участникам команды капитулировать с проекта',
    );
  }

  async openProjectConfiguratorPage(idCourse: string, typeTubs: 'performing' | 'checked' | 'team'): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global/course-project/${idCourse}/${typeTubs}`);
  }

  async openGroupProjectConfiguratorPage(idCourse: string, typeTubs: 'performing' | 'checked' | 'team'): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global/course-group-project/${idCourse}/${typeTubs}`);
  }
}
