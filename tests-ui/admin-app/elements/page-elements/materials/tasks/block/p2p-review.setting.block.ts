import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Button, Input, Select, Switch } from '../../../../../../base/locators';
import { SetP2pScaleDrawer } from '../drawer/set-p2p-scale.drawer';

export class P2pReviewSettingBlock extends BasePage {
  setP2pScaleDrawer: SetP2pScaleDrawer;
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.setP2pScaleDrawer = new SetP2pScaleDrawer(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.P2PReview.container');
  }

  get container(): Block {
    return new Block(this.block, 'Р2Р–проверка');
  }

  get p2pDropdown(): Select {
    return new Select(this.block.locator('[data-testid*="p2pDropdown"]'), 'Вид формулы финальной сборки');
  }

  get reviewsCountField(): Input {
    return new Input(this.block.locator('[data-testid*="reviewsCount"]').locator('input'), 'Количество требуемых проверок');
  }

  get reviewsDurationField(): Input {
    return new Input(this.block.locator('[data-testid*="reviewsDuration"]').locator('input'), 'Длительность проверок (в минутах)');
  }

  get reviewCostField(): Input {
    return new Input(this.block.locator('[data-testid*="reviewCost"]').locator('input'), 'Стоимость проверки (Peer Review points)');
  }

  get bonusPercentageField(): Input {
    return new Input(this.block.locator('[data-testid*="bonusPercentage"]').locator('input'), 'Процент за бонусную часть');
  }

  get firstMistakeCheckSwitch(): Switch {
    return new Switch(this.block.locator('[data-testid*="firstMistakeCheck"]'), 'Проверка до первой ошибки');
  }

  get campusEmployeeCheckSwitch(): Switch {
    return new Switch(this.block.locator('[data-testid*="campusEmployeeCheck"]'), 'Проверка сотрудником кампуса');
  }

  get setScaleForPeerCheckButton(): Button {
    return new Button(this.block.locator('button:has-text("Настроить веса за Р2Р-проверку")'), 'Настроить веса за Р2Р-проверку');
  }

  get errorsBlock(): Block {
    return new Block(this.block.locator('[data-testid*="p2pErrors"]'), 'Ошибка в блоке «Р2Р–проверка»');
  }
}
