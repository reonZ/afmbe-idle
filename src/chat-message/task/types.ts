import type {
    ArrayField,
    DocumentUUIDField,
    ModelPropsFromSchema,
    NumberField,
    SchemaField,
    SourceFromSchema,
    StringField,
} from "@7h3laughingman/foundry-types/client/data/fields.mjs";
import type { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type { TestDifficulty } from "application";
import type { ChatMessageAFMBE, ChatMessageDataShema, ChatMessageSourceAFMBE } from "chat-message";
import type { EvaluatedTaskRolls, ResolvedTaskRolls, TaskTargetSchema } from "roll";
import type { TaskMessageDataModel } from ".";

type TaskMessageModifierSchema = {
    label: StringField<string, string, true, false, false>;
    origin: DocumentUUIDField<ItemUUID>;
    value: NumberField<number, number, true, false, true>;
};

type TaskMessageModifier = ModelPropsFromSchema<TaskMessageModifierSchema>;

type TaskMessageCategory = TestDifficulty | "task";

type TaskMessageDataSchema = ChatMessageDataShema & {
    attribute: TaskTargetSchema["attribute"];
    category: StringField<TaskMessageCategory, TaskMessageCategory, false, true, true>;
    origin: DocumentUUIDField<ItemUUID, false, true, false>;
    modifiers: ArrayField<SchemaField<TaskMessageModifierSchema>>;
    traits: TaskTargetSchema["traits"];
};

type TaskMessageDataSource = SourceFromSchema<TaskMessageDataSchema>;

type TaskMessageSource = ChatMessageSourceAFMBE<"task", TaskMessageDataSource>;

type TaskMessageContext = {
    dice: ResolvedTaskRolls & { rolls: EvaluatedTaskRolls };
    header: string;
    modifiers: TaskMessageModifier[];
    result: number;
};

type PreCreateTaskMessageSource = DeepPartial<Omit<TaskMessageSource, "rolls" | "system" | "type">> & {
    system: TaskMessageDataSource;
    type: "task";
};

declare class TaskChatMessageAFMBE extends ChatMessageAFMBE {
    system: TaskMessageDataModel;
    rolls: EvaluatedTaskRolls;
}

export type {
    PreCreateTaskMessageSource,
    TaskChatMessageAFMBE,
    TaskMessageContext,
    TaskMessageDataSchema,
    TaskMessageDataSource,
    TaskMessageModifier,
    TaskMessageSource,
};
