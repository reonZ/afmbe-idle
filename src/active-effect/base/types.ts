import type { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import type {
    ArrayField,
    DocumentIdField,
    SchemaField,
    StringField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE } from "actor";
import type { ActiveEffectAFMBE, EFFECT_TYPES } from ".";
import type { AttributeActiveEffect } from "..";
import { ItemAFMBE } from "item";

type EffectType = (typeof EFFECT_TYPES)[number];

type EffectInstances<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> = {
    attribute: AttributeActiveEffect<TParent>;
};

type ActiveEffectTypeSchemaAFMBE<T extends EffectChangeSchemaAFMBE = EffectChangeSchemaAFMBE> = {
    changes: ArrayField<SchemaField<T>>;
};

type EffectChangeSchemaAFMBE = EffectChangeSchema & {
    _id: DocumentIdField;
};

type ActiveEffectChangeDataAFMBE = Omit<ActiveEffectChangeData<ActiveEffectAFMBE>, "key" | "value"> & {
    key: string;
    value: StringField<string, string, true, false, true>;
};

export type {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectTypeSchemaAFMBE,
    EffectChangeSchemaAFMBE,
    EffectInstances,
    EffectType,
};
