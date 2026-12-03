import type { ModelPropsFromSchema, SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ModifierChangeSchemaExtension } from "active-effect";
import type { ActorAFMBE, ActorDataSchema, CharacterSource, ZombieSource } from "actor";
import type { PositiveIntergerValueField } from "fields";
import type { TokenDocumentAFMBE } from "misc";
import type {
    CREATURE_ATTRIBUTES,
    CREATURE_MODIFIER_AFFECTS,
    CREATURE_SECONDARIES,
    CREATURE_TASK_CATEGORIES,
    CreatureDataModel,
} from ".";

type CreatureTaskCategory = (typeof CREATURE_TASK_CATEGORIES)[number];
type CreatureModifierAffects = (typeof CREATURE_MODIFIER_AFFECTS)[number];

type CreatureModifier = SourceFromSchema<ModifierChangeSchemaExtension> & {
    value: string;
};

type CreatureAttributeType = (typeof CREATURE_ATTRIBUTES)[number];
type CreatureSecondaryType = (typeof CREATURE_SECONDARIES)[number];

type CreatureDataSchema = ActorDataSchema & {
    endurance: PositiveIntergerValueField;
    essence: PositiveIntergerValueField;
    life: PositiveIntergerValueField;
};

type CreatureDataSource = ModelPropsFromSchema<CreatureDataSchema>;

type CreatureSecondaryAttributes = Record<CreatureSecondaryType, { value: number; max?: number }>;

declare abstract class CreatureAFMBE<
    TParent extends TokenDocumentAFMBE | null = TokenDocumentAFMBE | null,
> extends ActorAFMBE<TParent> {
    system: CreatureDataModel;
}

type CreatureSource = CharacterSource | ZombieSource;

export type {
    CreatureAFMBE,
    CreatureAttributeType,
    CreatureDataSchema,
    CreatureDataSource,
    CreatureModifier,
    CreatureModifierAffects,
    CreatureSecondaryAttributes,
    CreatureSecondaryType,
    CreatureSource,
    CreatureTaskCategory,
};
