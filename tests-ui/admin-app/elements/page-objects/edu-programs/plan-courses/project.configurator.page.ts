import { CoursesConfiguratorPage } from './courses.configurator.page';
import { Page } from '@playwright/test';
import { Button, Input, Select, Switch } from '../../../../../base/locators';

export class ProjectConfiguratorPage extends CoursesConfiguratorPage {
  constructor(page: Page, baseURL: string) {
    super(page, baseURL);
  }
  get teamLocationSelect(): Select {
    return new Select(this.page.getByTestId('PlanConfigurator.TeamLocation'), 'Выбор: Вид формирования команды');
  }

  get teamCreateOptionSelect(): Select {
    return new Select(this.page.getByTestId('PlanConfigurator.TeamCreateOption'), 'Выбор: Локация команды');
  }

  get teamAmountMinInput(): Input {
    return new Input(
      this.page.locator('[data-testid="PlanConfigurator.TeamAmountMinButton"] input'),
      'Поле ввода минимального количества участников',
    );
  }

  get teamAmountMaxInput(): Input {
    return new Input(
      this.page.locator('[data-testid="PlanConfigurator.TeamAmountMaxButton"] input'),
      'Поле ввода максимального количества участников',
    );
  }

  get enableSurrenderSwitch(): Switch {
    return new Switch(
      this.page.getByTestId('PlanConfigurator.EnableSurrenderSwitch'),
      'Чекбокс: Разрешать участникам команды капитулировать с проекта',
    );
  }

  get surrenderDaysInput(): Input {
    return new Input(
      this.page.locator('[data-testid="PlanConfigurator.SurrenderDaysInput"] input'),
      'Поле ввода: Дни на автоматическое расформирование',
    );
  }

  tabRulesButton(rule: 'performing' | 'checked' | 'team'): Button {
    return new Button(this.page.getByTestId(`PlanConfigurator.Tabs.${rule}`), `Вкладка на странице "${rule}"`);
  }

  async openProjectConfiguratorPage(idCourse: string, typeTubs: 'performing' | 'checked' | 'team'): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global/course-project/${idCourse}/${typeTubs}`);
  }

  async openGroupProjectConfiguratorPage(idCourse: string, typeTubs: 'performing' | 'checked' | 'team'): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global/course-group-project/${idCourse}/${typeTubs}`);
  }
}
