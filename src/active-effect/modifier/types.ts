import type {
    ArrayField,
    DocumentUUIDField,
    ModelPropsFromSchema,
    SchemaField,
    SourceFromSchema,
    StringField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type { ActorAFMBE, CREATURE_MODIFIER_AFFECTS, CreatureAttributeField } from "actor";
import type { BooleanField } from "fields";
import type { ItemAFMBE } from "item";
import type { ModifierEffectTypeDataModel } from ".";
import type { ActiveEffectAFMBE } from "..";

type ModifierChangeKey = "system.modifiers";

type ModifierAffects = (typeof CREATURE_MODIFIER_AFFECTS)[number];

type ModifierChangeTargetSchema = {
    attribute: CreatureAttributeField<false, true>;
    traits: ArrayField<StringField<string, string, true, false, false>, string[], string[], false, true, false>;
};

type ModifierChangeSchemaExtension = {
    active: BooleanField;
    affects: StringField<ModifierAffects, ModifierAffects, true, false, true>;
    label: StringField<string, string, true, false, true>;
    origin: DocumentUUIDField<ItemUUID>;
    targets: SchemaField<
        ModifierChangeTargetSchema,
        SourceFromSchema<ModifierChangeTargetSchema>,
        ModelPropsFromSchema<ModifierChangeTargetSchema>,
        false,
        true,
        true
    >;
};

type ModifierChangeData = Prettify<
    SourceFromSchema<ModifierChangeSchemaExtension> & {
        value: string;
    }
>;

declare class ModifiereActiveEffect<
    TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null,
> extends ActiveEffectAFMBE<TParent> {
    system: ModifierEffectTypeDataModel<this>;
}

export type { ModifierChangeData, ModifierChangeKey, ModifierChangeSchemaExtension, ModifiereActiveEffect };
