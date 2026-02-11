import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';

import { BaseElement } from 'base/elements/platform-elements';
import { TasksBankDrawer } from '../../../page-elements/materials/projects/drawer/tasks-bank.drawer';
import { ProjectCardModal } from '../../../page-elements/materials/projects/modal/project.card.modal';

export class ProjectsModulesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: ProjectCardModal;
  tasksBankDrawer: TasksBankDrawer;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new ProjectCardModal(page);
    this.tasksBankDrawer = new TasksBankDrawer(page);
  }

  get createProjectButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать проект' }), 'Создать проект');
  }

  get breadcrumbProjectsButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Проекты")'), 'Хлебная крошка «Проекты»');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.locator('[name="title"]'), 'Название');
  }

  get descriptionField(): Input {
    return new Input(this.page.locator('[name="description"]'), 'Описание');
  }

  get durationField(): Input {
    return new Input(this.page.locator('[name="duration"]'), 'Длительность (в часах)');
  }

  get tagsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="MainInfo.TagsCombobox"]'), 'Теги');
  }

  get tagsField(): Input {
    return new Input(this.page.locator('[data-testid*="MainInfo.TagsCombobox"]').locator('input'), 'Теги');
  }

  get subjectDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="MainInfo.SubjectDropdown"]'), 'Предмет');
  }

  get subjectField(): Input {
    return new Input(this.page.locator('[data-testid*="MainInfo.SubjectDropdown"]').locator('input'), 'Предмет');
  }

  get stageDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="MainInfo.StageDropdown"]'), 'Параллель');
  }

  get stageField(): Input {
    return new Input(this.page.locator('[data-testid*="MainInfo.StageDropdown"]').locator('input'), 'Параллель');
  }

  // Настройки повторного прохождения

  get attemptCountingFormulaDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="FormulaDropdown"]'), 'Вид формулы финальной сборки');
  }

  get attemptCountingFormulaField(): Input {
    return new Input(this.page.locator('[data-testid*="FormulaDropdown"]').locator('input'), 'Вид формулы финальной сборки');
  }

  get limitedAttemptsSwitch(): Switch {
    return new Switch(this.page.locator('[data-testid*="LimitedAttemptsSwitch"]').locator('input'), 'Ограниченное кол-во попыток');
  }

  get maxAttemptsField(): Input {
    return new Input(this.page.locator('[data-testid*="MaxAttemptsTextField"]').locator('input'), 'Кол-во попыток выполнения');
  }

  // Блок «Задания»

  get addTaskWarningTextBlock(): Block {
    return new Block(this.page.locator('[data-testid*="EmptyTask.AddTaskWarningText"]'), 'Необходимо добавить задание');
  }

  get createNewTaskButton(): Button {
    return new Button(this.page.locator('[data-testid*="EmptyTask.CreateNewTaskButton"]'), 'Новое задание');
  }

  get addFromBankButton(): Button {
    return new Button(this.page.locator('[data-testid*="EmptyTask.AddFromBankButton"]'), 'Задание из банка');
  }

  get editTaskButton(): Button {
    return new Button(this.page.locator('[data-testid*="TaskInfo.EditTaskButton"]'), 'Редактировать задание');
  }

  get deleteTaskButton(): Button {
    return new Button(this.page.locator('[data-testid*="TaskInfo.DeleteTaskButton"]'), 'Удалить задание');
  }

  get showTaskButton(): Button {
    return new Button(this.page.locator('[data-testid*="TaskInfo.ShowTaskButton"]'), 'Посмотреть задание');
  }

  get taskTitleTextBlock(): Block {
    return new Block(this.page.locator('[data-testid*="TaskInfo.TitleText"]'), 'Наименование задания');
  }

  get taskXpTextBlock(): Block {
    return new Block(this.page.locator('[data-testid*="TaskInfo.XpLabel"]'), 'XP задания');
  }

  // Блок «Уровень публикации»

  get scopeWarningTextBlock(): Block {
    return new Block(this.page.locator('[data-testid*="ScopeLevel.ScopeWarningText"]'), 'Уровень публикации должен быть глобальный');
  }

  get scopeLevelDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="ScopeLevel.ScopeDropdown"]'), 'Уровень публикации');
  }

  get scopeLevelField(): Input {
    return new Input(this.page.locator('[data-testid*="ScopeLevel.ScopeDropdown"]').locator('input'), 'Уровень публикации');
  }

  async openMaterialsProjectCard(projectId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/projects/${projectId}`);
  }
}
