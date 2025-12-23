import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';
import { CourseType } from '../../../../../../utils/graphql/generated/schema.generated';

export class CoursesSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get newCourseHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый курс');
  }

  get createCourseButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать курс' }), 'Создать курс');
  }

  get breadcrumbCoursesButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Курсы")'), 'Хлебная крошка «Курсы»');
  }

  get saveCourseButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Сохранить' }), 'Сохранить');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.locator('[name="name"]'), 'Название');
  }

  get descriptionField(): Input {
    return new Input(this.page.locator('[name="description"]'), 'Описание');
  }

  get tagsDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Course.tagsDropdown'), 'Теги');
  }

  get subjectDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Course.subjectDropdown'), 'Предмет');
  }

  get experienceField(): Input {
    return new Input(this.page.getByTestId('Containers.Course.experience').locator('input'), 'XP');
  }

  get percentageOfCompletionField(): Input {
    return new Input(this.page.getByTestId('Containers.Course.percentageOfCompletion').locator('input'), 'Процент прохождения');
  }

  // Проекты в курсе

  get projectsInCourseBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Course.ProjectsInCourse'), 'Проекты в курсе');
  }

  get projectsInCourseCountBlock(): Block {
    return new Block(
      this.projectsInCourseBlock.getLocator.getByTestId('Containers.Course.ProjectsInCourse.projectsCount'),
      'Проекты в курсе: Количество проектов',
    );
  }

  get projectsInCourseErrorTextBlock(): Block {
    return new Block(
      this.projectsInCourseBlock.getLocator.getByTestId('Containers.Course.ProjectsInCourse.errorText'),
      'Проекты в курсе: Предупреждение',
    );
  }

  // Настройки повторного прохождения

  get attemptCountingFormulaDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Course.attemptCountingFormulaDropdown'), 'Вид формулы финальной сборки');
  }

  get limitedAttemptsSwitch(): Switch {
    return new Switch(this.page.getByTestId('Containers.Course.limitedAttemptsSwitch'), 'Ограниченное кол-во попыток');
  }

  get attemptsCountField(): Input {
    return new Input(this.page.getByTestId('Containers.Course.attemptsCount').locator('input'), 'Кол-во повторных попыток выполнения');
  }

  courseTypeRadioButton(type: CourseType): Switch {
    return new Switch(this.page.getByTestId(`Containers.Course.courseType.${type}.Button`), `Формат курса: ${type}`);
  }
}
