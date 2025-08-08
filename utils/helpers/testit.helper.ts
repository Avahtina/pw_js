import { testit } from 'testit-adapter-playwright';

// ToDo
export class TestItHelper {
  static async setWorkItemIds(title: string): Promise<void> {
    const id = title.match(/#ID-(\d+)/)?.[1];
    if (id) {
      await testit.workItemIds([id]);
    }
  }

  static async setClassName(name: string): Promise<void> {
    const classname = name ? name : 'Имя тест-сьюта не задано';
    await testit.classname(classname);
  }

  static async setNameSpace(name: string): Promise<void> {
    const classname = name ? name : 'Имя продукта не задано';
    await testit.namespace(classname);
  }
}
