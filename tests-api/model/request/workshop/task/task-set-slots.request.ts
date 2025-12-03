import { ChangeTaskSetSlotsRequest, PlaylistType, TaskSetSlotInput } from '../../../../../utils/graphql/generated/schema.generated';

export class TaskSetSlotsRequest {
  taskSetId: string;
  playlistType: PlaylistType;
  isSchool21: boolean;
  isNeedToCheckAffecting: boolean;
  slots: TaskSetSlotInput[];

  constructor(input: Partial<ChangeTaskSetSlotsRequest> & { taskSetId: string; slots: TaskSetSlotInput[] }) {
    this.taskSetId = input.taskSetId;
    this.slots = input.slots ?? [];
    this.playlistType = input.playlistType ?? PlaylistType.BASE;
    this.isSchool21 = input.isSchool21 ?? true;
    this.isNeedToCheckAffecting = input.isNeedToCheckAffecting ?? false;
  }
}
