import type { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import type {
    DataModelConstructionContext,
    DataSchema,
} from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type {
    ArrayField,
    DataField,
    ModelPropsFromSchema,
    SchemaField,
    SourceFromSchema,
    StringField,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import type {
    CreatureAFMBE,
    CreatureAttributeField,
    CreatureAttributeType,
    CreatureModifierAffects,
    CreatureSecondaryField,
    CreatureSecondaryType,
} from "actor";
import type { BooleanField } from "fields";
import type { BaseEffectChange } from ".";
import type { ActiveEffectAFMBE, ActiveEffectChangeDataAFMBE, ActiveEffectType } from "..";

type _BaseEffectChange<
    TDocument extends ClientDocument = ClientDocument,
    TChangeKey extends string = string,
    TSchemaExtension extends DataSchema = DataSchema,
    TTargetValue extends unknown = number,
    TTargetDocument extends ClientDocument = CreatureAFMBE,
> = {
    new (
        data?: DeepPartial<SourceFromSchema<EffectChangeSchema & TSchemaExtension>>,
        options?: BaseEffectConstructionContext<TDocument>,
    ): BaseEffectChange<TDocument, TChangeKey, TSchemaExtension>;
    readonly type: ActiveEffectType;
    isValidKey(key: Maybe<string>): key is TChangeKey;
    isValidTarget(target: ClientDocument): target is TTargetDocument;
    isValidTargetValue(value: unknown): value is TTargetValue;
};

type BaseEffectConstructionContext<TDocument extends ClientDocument> =
    DataModelConstructionContext<ActiveEffectAFMBE> & {
        target?: TDocument;
    };

type EffectChangeTemplateFieldConfigs = {
    label?: string | boolean;
    placeholder?: string;
    name?: string;
};

type EffectChangeTemplateField = {
    configs?: EffectChangeTemplateFieldConfigs;
    field: DataField;
    value: unknown;
};

type ActiveEffectChangeSource<TExtension extends DataSchema> = DeepPartial<Omit<ActiveEffectChangeDataAFMBE, "value">> &
    DeepPartial<SourceFromSchema<TExtension>> & {
        value: string;
    };

type ActiveEffectChangeModelProps<TExtension extends DataSchema> = Omit<ActiveEffectChangeDataAFMBE, "key" | "value"> &
    ModelPropsFromSchema<TExtension> & {
        key: string;
        value: string;
    };

type AttributeChangeKey = `system.attributes.${CreatureAttributeType}`;

type AttributeChangeSchemaExtension = {
    attribute: CreatureAttributeField<true, false>;
};

type ModifierChangeKey = "system.modifiers";

type ModifierChangeTargetsSchema = {
    attribute: CreatureAttributeField<false, true>;
    traits: ArrayField<StringField<string, string, true, false>>;
};

type ModifierChangeSchemaExtension = {
    active: BooleanField;
    affects: StringField<CreatureModifierAffects, CreatureModifierAffects, true, false, true>;
    label: StringField<string, string, true, false, true>;
    targets: SchemaField<ModifierChangeTargetsSchema>;
};

type SecondaryChangeKey = `system.${CreatureSecondaryType}.max`;

type SecondaryChangeSchemaExtension = {
    attribute: CreatureSecondaryField<true, false>;
};

type SpeedChangeKey = "system.speed.base";

type SpeedChangeSchemaExtension = {};

export type {
    _BaseEffectChange,
    ActiveEffectChangeModelProps,
    ActiveEffectChangeSource,
    AttributeChangeKey,
    AttributeChangeSchemaExtension,
    BaseEffectConstructionContext,
    EffectChangeTemplateField,
    EffectChangeTemplateFieldConfigs,
    ModifierChangeKey,
    ModifierChangeSchemaExtension,
    ModifierChangeTargetsSchema,
    SecondaryChangeKey,
    SecondaryChangeSchemaExtension,
    SpeedChangeKey,
    SpeedChangeSchemaExtension,
};
