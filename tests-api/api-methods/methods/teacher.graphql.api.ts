import { GraphQLClient } from '../graphql-client';
import { ChangeTaskSetSlotsRequest, StudyModuleLevelInput, StudyModuleMetaInput } from '../../../utils/graphql/generated/schema.generated';

export class TeacherGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveModule
   * Описание: Добавить проект
   */
  async saveModule(
    module: StudyModuleMetaInput,
    levels: StudyModuleLevelInput[],
    moduleId: string | null = null,
  ): Promise<{
    id: string;
    title: string;
    taskSets: {
      id: string;
      taskSetId: string;
      slots: {
        id: string;
        slotId: string;
        isCheck: boolean;
        goalElementId: string;
      }[];
    }[];
  }> {
    return this.mutation((mutation) => {
      const response = mutation.teacher!.saveModule({ levels, module, moduleId });

      return {
        id: response.id!,
        title: response.title!,
        taskSets: response.taskSets.map((task) => ({
          id: task.id!,
          taskSetId: task.taskSetId!,
          slots: task.slots.map((slot) => ({ id: slot.id!, slotId: slot.slotId!, goalElementId: slot.goalElementId!, isCheck: slot.isCheck! })),
        })),
      };
    });
  }

  /**
   * Мутация: ChangeTaskSetSlots
   * Описание: Добавить задания на проект
   */
  async changeTaskSetSlots(request: ChangeTaskSetSlotsRequest): Promise<{ isSuccess: boolean }> {
    return this.mutation((mutation) => {
      const response = mutation.teacher!.changeTaskSetSlots({ request });

      return { isSuccess: response.isSuccess! };
    });
  }

  /**
   * Запрос: GetModulesByIds
   * Описание: Получить информацию по проектам
   */
  async getModulesByIds(ids: string[]): Promise<
    {
      id: string;
      title: string;
      taskSets: {
        id: string;
        taskSetId: string;
        slots: {
          id: string;
          slotId: string;
          goalElementId: string;
        }[];
      }[];
    }[]
  > {
    return this.query((query) => {
      const response = query.teacher!.getModulesByIds({ ids });
      return response.map((module) => ({
        id: module.id!,
        title: module.title!,
        taskSets: module.taskSets.map((task) => ({
          id: task.id!,
          taskSetId: task.taskSetId!,
          slots: task.slots.map((slot) => ({ id: slot.id!, slotId: slot.slotId!, goalElementId: slot.goalElementId! })),
        })),
      }));
    });
  }
}
