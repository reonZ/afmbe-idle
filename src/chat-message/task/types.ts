import type {
    ArrayField,
    DocumentUUIDField,
    ModelPropsFromSchema,
    NumberField,
    SchemaField,
    StringField,
} from "@7h3laughingman/foundry-types/client/data/fields.mjs";
import type { CreatureModifierSchema, CreatureModifierTargetsSchema } from "actor";
import type { TestDifficulty } from "application";
import type { ChatMessageAFMBE, ChatMessageDataShema, ChatMessageSourceAFMBE } from "chat-message";
import type { EvaluatedTaskRolls, ResolvedTaskRolls } from "roll";
import type { TaskMessageDataModel } from ".";

type TaskMessageModifierSchema = Pick<CreatureModifierSchema, "label" | "origin"> & {
    value: NumberField<number, number, true, false, true>;
};

type TaskMessageModifier = ModelPropsFromSchema<TaskMessageModifierSchema>;

type TaskMessageCategory = TestDifficulty | "task";

type TaskMessageDataSchema = ChatMessageDataShema & {
    attribute: CreatureModifierTargetsSchema["attribute"];
    category: StringField<TaskMessageCategory, TaskMessageCategory, false, true, true>;
    origin: DocumentUUIDField;
    modifiers: ArrayField<SchemaField<TaskMessageModifierSchema>>;
    traits: CreatureModifierTargetsSchema["traits"];
};

type TaskMessageDataSource = ModelPropsFromSchema<TaskMessageDataSchema>;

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
    TaskMessageSource,
};
