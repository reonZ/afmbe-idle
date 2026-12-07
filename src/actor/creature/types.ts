import type {
    ArrayField,
    DocumentUUIDField,
    ModelPropsFromSchema,
    SchemaField,
    SourceFromSchema,
    StringField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";

import { DataModelConstructionContext } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type { ActorAFMBE, ActorDataSchema, CharacterSource, ZombieSource } from "actor";
import type { BooleanField, PositiveIntergerValueField } from "fields";
import { ItemAFMBE } from "item";
import type { TokenDocumentAFMBE } from "misc";
import type {
    CREATURE_ATTRIBUTES,
    CREATURE_MODIFIER_AFFECTS,
    CREATURE_SECONDARIES,
    CREATURE_TASK_CATEGORIES,
    CreatureAttributeField,
    CreatureDataModel,
    CreatureModifiersField,
} from ".";

type CreatureTaskCategory = (typeof CREATURE_TASK_CATEGORIES)[number];
type CreatureModifierAffects = (typeof CREATURE_MODIFIER_AFFECTS)[number];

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

type CreatureModifierTargetsSchema = {
    attribute: CreatureAttributeField<false, true>;
    traits: ArrayField<StringField<string, string, true, false>>;
};

type CreatureModifierTargets = ModelPropsFromSchema<CreatureModifierTargetsSchema>;

type CreatureModifierSchema = {
    active: BooleanField;
    affects: StringField<CreatureModifierAffects, CreatureModifierAffects, true, false, true>;
    label: StringField<string, string, true, false, true>;
    origin: DocumentUUIDField<ItemUUID>;
    targets: SchemaField<CreatureModifierTargetsSchema>;
    value: StringField<string, string, true, false, true>;
};

type CreatureModifierData = Prettify<
    Omit<SourceFromSchema<CreatureModifierSchema>, "value"> & {
        value: string | number;
    }
>;

type CreatureModifierConstructionContext<TParent extends CreatureAFMBE = CreatureAFMBE> =
    DataModelConstructionContext<TParent> & {
        item?: ItemAFMBE | null;
        origin?: {
            actor?: ActorAFMBE | null;
            item?: ItemAFMBE | null;
            token?: TokenDocumentAFMBE | null;
        };
    };

type CreatureSource = CharacterSource | ZombieSource;

type CreatureVirtualSchema = {
    modifiers: CreatureModifiersField;
};

export type {
    CreatureAFMBE,
    CreatureAttributeType,
    CreatureDataSchema,
    CreatureDataSource,
    CreatureModifierAffects,
    CreatureModifierConstructionContext,
    CreatureModifierData,
    CreatureModifierSchema,
    CreatureModifierTargets,
    CreatureSecondaryAttributes,
    CreatureSecondaryType,
    CreatureSource,
    CreatureTaskCategory,
    CreatureVirtualSchema,
};
