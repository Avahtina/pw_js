import { Page } from '@playwright/test';
import { Block, Button, Input, Select } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

export class CoursesConfiguratorPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get configuratorNameHeaderBlock(): Block {
    return new Block(this.page.locator('[data-testid*="PageHeader.Title"]'), 'Наименование конструктора');
  }

  get headerSaveButton(): Button {
    return new Button(this.page.locator('[data-test-id*="HeaderButtons.saveButton"]'), 'Кнопка сохранение изменений в заголовке');
  }

  get toastMessageTitleBlock(): Block {
    return new Block(this.page.getByTestId('Snackbar.Toast.Message.title'), 'Сообщения в тосте');
  }

  get undoRuleBlockButton(): Button {
    return new Button(this.page.getByTestId('PlanConfigurator.Undo'), `Кнопка отменить`);
  }

  get addRuleSectionButton(): Button {
    return new Button(this.page.getByTestId('PlanConfigurator.AddRuleSection'), 'Кнопка "Создать правило" (в хедере)');
  }

  get pasteRulesButton(): Button {
    return new Button(this.page.getByTestId(`PlanConfigurator.PasteRule`), `Кнопка "вставить правило"`);
  }

  copyRuleBlockButton(numberId: number): Button {
    return new Button(
      this.ruleGroupElement(numberId).getLocator.locator(`div[aria-label="Скопировать блок"] button`),
      `Скопировать блок группы: ${numberId}`,
    );
  }

  tubRulesButton(rule = 'performing'): Button {
    return new Button(this.page.getByTestId(`PlanConfigurator.Tabs.${rule}`), `Вкладка на странице "${rule}"`);
  }

  ruleGroupElement(numberId: number): Block {
    return new Block(this.page.getByTestId(`PlanConfigurator.RuleGroup.${numberId}`), `Элемент группы правил под номером ${numberId}`);
  }

  ruleElement(numberGroup: number, numberRule: number): Block {
    return new Block(
      this.ruleGroupElement(numberGroup).getLocator.getByTestId('PlanConfigurator.Rule').nth(numberRule),
      `Элемент правила под номером ${numberRule}, Группы: ${numberGroup}`,
    );
  }

  logicalOperatorGroupSelect(numberSelect: number): Select {
    return new Select(
      this.page.getByTestId('PlanConfigurator.LogicalOperator').nth(numberSelect),
      `Логическая связка групп по счету ${numberSelect}`,
    );
  }

  // Элементы для взаимодействия с правилами

  logicalOperatorInGroupSelect(groupNumber: number, numberSelect: number): Select {
    return new Select(
      this.ruleGroupElement(groupNumber).getLocator.getByTestId('PlanConfigurator.LogicalOperatorValue').nth(numberSelect),
      `Логическая связка групп по счету ${numberSelect}`,
    );
  }

  mainFieldValueSelect(numberGroup: number, numberRule: number): Select {
    return new Select(
      this.ruleElement(numberGroup, numberRule).getLocator.getByTestId('PlanConfigurator.MainFieldValue'),
      `Поле выбора главного правила. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  ruleValueDropdownSingleSelect(numberGroup: number, numberRule: number): Select {
    return new Select(
      this.ruleElement(numberGroup, numberRule).getLocator.getByTestId('PlanConfigurator.RuleValueDropdownSingle'),
      `Выпадающий список правила. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  ruleValueComboboxMultipleSelect(numberGroup: number, numberRule: number): Select {
    return new Select(
      this.ruleElement(numberGroup, numberRule).getLocator.getByTestId('PlanConfigurator.RuleValueComboboxMultiple'),
      `Множественный выбор. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  ruleValueTextFieldInput(numberGroup: number, numberRule: number): Input {
    return new Input(
      this.ruleElement(numberGroup, numberRule).getLocator.locator('[data-testid="PlanConfigurator.RuleValueTextField"] input'),
      `Текстовое поле значения правила. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  subFieldValueSelect(numberGroup: number, numberRule: number): Select {
    return new Select(
      this.ruleElement(numberGroup, numberRule).getLocator.getByTestId('PlanConfigurator.SubFieldValue'),
      `Поле выбора дополнительного правила. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  selectOperatorSelect(numberGroup: number, numberRule: number): Select {
    return new Select(
      this.ruleGroupElement(numberGroup).getLocator.getByTestId('PlanConfigurator.SelectOperator').nth(numberRule),
      `Поле выбора приравнивания для правила. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  deleteRuleButton(numberGroup: number, numberRule: number): Button {
    return new Button(
      this.ruleElement(numberGroup, numberRule).getLocator.getByTestId('PlanConfigurator.DeleteRule'),
      `Кнопка удаления правила. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  addRuleButton(numberGroup: number, numberRule: number): Button {
    return new Button(
      this.ruleElement(numberGroup, numberRule).getLocator.getByTestId('PlanConfigurator.AddRule'),
      `Кнопка добавления условия. Под номером - ${numberRule}, группы - ${numberGroup}`,
    );
  }

  async openCoursesConfiguratorPage(idCourse: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/plan-configurator/global-course-out-of-plan/course/${idCourse}/performing`);
  }
}
