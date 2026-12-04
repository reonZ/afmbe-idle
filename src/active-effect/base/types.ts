import type { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import type { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type {
    ActiveEffectChangePhase,
    ActiveEffectChangeType,
} from "@7h3laughingman/foundry-types/common/constants.mjs";
import type {
    ArrayField,
    DataField,
    ModelPropsFromSchema,
    SchemaField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type {
    ActiveEffectSource,
    EffectChangeSchema,
} from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type { ActorAFMBE } from "actor";
import type { ItemAFMBE } from "item";
import type { ActiveEffectAFMBE, ActiveEffectTypeDataModelAFMBE, EFFECT_TYPES } from ".";
import type { AttributeActiveEffect, ModifiereActiveEffect, SecondaryActiveEffect, SpeedActiveEffect } from "..";

type EffectType = (typeof EFFECT_TYPES)[number];

type EffectInstances<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> = {
    attribute: AttributeActiveEffect<TParent>;
    modifier: ModifiereActiveEffect<TParent>;
    secondary: SecondaryActiveEffect<TParent>;
    speed: SpeedActiveEffect<TParent>;
};

type EffectCachedField = {
    field: DataField;
    name: string;
};

type EffectTemplateField = {
    configs?: EffectTemplateFieldConfigs;
    field: DataField;
    value: unknown;
};

type EffectTemplateFieldConfigs = {
    label?: string | boolean;
    placeholder?: string;
    name?: string;
};

type ActiveEffectTypeSchemaAFMBE<T extends EffectChangeSchemaAFMBE = EffectChangeSchemaAFMBE> = {
    changes: ArrayField<SchemaField<T>>;
};

type EffectChangeSchemaAFMBE = EffectChangeSchema;

type EffectChangeValueOptions = {
    max?: number;
    min?: number;
    step?: number;
};

type ActiveEffectChangeDataAFMBE<TExtensionSchema extends DataSchema = DataSchema> = Omit<
    ActiveEffectChangeData<ActiveEffectAFMBE>,
    "phase" | "type" | "value"
> &
    ModelPropsFromSchema<TExtensionSchema> & {
        phase: ActiveEffectChangePhase;
        type: ActiveEffectChangeType;
        value: string;
    };

type BuiltinActiveEffectData = {
    _source: ActiveEffectSourceAFMBE;
    get changes(): ActiveEffectChangeDataAFMBE[];
    system: ActiveEffectTypeDataModelAFMBE;
    type: EffectType;
};

type BuiltinActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> =
    ActiveEffectAFMBE<TParent> & BuiltinActiveEffectData;

type ActiveEffectSourceAFMBE = Omit<ActiveEffectSource, "system"> & {
    system: {
        changes?: ActiveEffectChangeDataAFMBE[];
    };
};

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectSourceAFMBE,
    ActiveEffectTypeSchemaAFMBE,
    BuiltinActiveEffectAFMBE,
    BuiltinActiveEffectData,
    EffectCachedField,
    EffectChangeSchemaAFMBE,
    EffectChangeValueOptions,
    EffectInstances,
    EffectTemplateField,
    EffectTemplateFieldConfigs,
    EffectType,
};
