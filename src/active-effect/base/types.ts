import type { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import type { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type {
    ArrayField,
    DocumentIdField,
    ModelPropsFromSchema,
    SchemaField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type { ActorAFMBE } from "actor";
import type { ItemAFMBE } from "item";
import type { ActiveEffectAFMBE, EFFECT_TYPES } from ".";
import type { AttributeActiveEffect, ModifiereActiveEffect } from "..";

type EffectType = (typeof EFFECT_TYPES)[number];

type EffectInstances<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> = {
    attribute: AttributeActiveEffect<TParent>;
    modifier: ModifiereActiveEffect<TParent>;
};

type ActiveEffectTypeSchemaAFMBE<T extends EffectChangeSchemaAFMBE = EffectChangeSchemaAFMBE> = {
    changes: ArrayField<SchemaField<T>>;
};

type EffectChangeSchemaAFMBE = EffectChangeSchema & {
    _id: DocumentIdField;
};

type ActiveEffectChangeDataAFMBE<TExtensionSchema extends DataSchema = DataSchema> = Omit<
    ActiveEffectChangeData<ActiveEffectAFMBE>,
    "key" | "value"
> &
    ModelPropsFromSchema<TExtensionSchema> & {
        key: string;
        value: string;
    };

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectTypeSchemaAFMBE,
    EffectChangeSchemaAFMBE,
    EffectInstances,
    EffectType,
};
