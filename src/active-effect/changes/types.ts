import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import type { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import type {
    DataModelConstructionContext,
    DataSchema,
} from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type { DataField, SchemaField, SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type { ActiveEffectAFMBE } from "active-effect/document";
import type {
    CreatureAttributeField,
    CreatureAttributeType,
    CreatureSecondaryField,
    CreatureSecondaryType,
} from "actor";
import type { ResolvableValueField } from "fields";
import type { BaseActiveEffectChange } from ".";
import type { ActiveEffectType } from "..";

interface _BaseActiveEffectChange<
    TValueSchema extends ActiveEffectChangeValueSchema = ActiveEffectChangeValueSchema,
    TTargetDocument extends ClientDocument = ClientDocument,
    TTargetValue extends unknown = unknown,
    TSchema extends ActiveEffectChangeSchema<TValueSchema> = ActiveEffectChangeSchema<TValueSchema>,
> extends foundry.abstract.DataModel<ActiveEffectAFMBE, TSchema> {
    new (
        data?: DeepPartial<SourceFromSchema<TSchema>>,
        options?: DataModelConstructionContext<ActiveEffectAFMBE>,
    ): BaseActiveEffectChange<TValueSchema, TTargetDocument, TTargetValue, TSchema>;
    readonly type: ActiveEffectType;
    isValidTargetDocument(targetDoc: ClientDocument): targetDoc is TTargetDocument;
    isValidTargetValue(value: unknown): value is TTargetValue;
}

type ActiveEffectChangeValueSchema = {
    value: ResolvableValueField;
};

type ActiveEffectChangeSchema<TValueSchema extends ActiveEffectChangeValueSchema = ActiveEffectChangeValueSchema> =
    Omit<EffectChangeSchema, "value"> & {
        value: SchemaField<TValueSchema>;
    };

type ActiveEffectChangeTemplateFieldConfigs = {
    label?: string | boolean;
    placeholder?: string;
    name?: string;
};

type ActiveEffectChangeTemplateField = {
    configs?: ActiveEffectChangeTemplateFieldConfigs;
    field: DataField;
    value: unknown;
};

type AttributeChangeKey = `system.attributes.${CreatureAttributeType}`;

type AttributeEffectValueSchema = {
    attribute: CreatureAttributeField<true, false>;
    value: ResolvableValueField;
};

type SecondaryChangeKey = `system.${CreatureSecondaryType}.max`;

type SecondaryEffectValueSchema = {
    attribute: CreatureSecondaryField<true, false>;
    value: ResolvableValueField;
};

type ActiveEffectChangeFieldKey<TValueSchema extends ActiveEffectChangeValueSchema = ActiveEffectChangeValueSchema> =
    | `value.${NestedChnageFieldKey<TValueSchema>}`
    | Prettify<Exclude<keyof ActiveEffectChangeData, "effect" | "key" | "value">>;

type DotPrefix<T extends string> = T extends "" ? "" : `.${T}`;

type NestedChnageFieldKey<T> = (
    T extends SchemaField
        ? NestedChnageFieldKey<T["fields"]>
        : T extends DataSchema
          ? { [K in Exclude<keyof T, symbol>]: `${K}${DotPrefix<NestedChnageFieldKey<T[K]>>}` }[Exclude<
                keyof T,
                symbol
            >]
          : ""
) extends infer D
    ? Extract<D, string>
    : never;

export type {
    _BaseActiveEffectChange,
    ActiveEffectChangeFieldKey,
    ActiveEffectChangeSchema,
    ActiveEffectChangeTemplateField,
    ActiveEffectChangeTemplateFieldConfigs,
    ActiveEffectChangeValueSchema,
    AttributeChangeKey,
    AttributeEffectValueSchema,
    SecondaryChangeKey,
    SecondaryEffectValueSchema,
};
