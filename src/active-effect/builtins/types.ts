import type { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import type {
    DataModelConstructionContext,
    DataSchema,
} from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import type { ModelPropsFromSchema, SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { CreatureAttributeField, CreatureAttributeType, CreatureSecondaryField, CreatureSecondaryType } from "actor";
import type { BaseEffectChange } from ".";
import type { ActiveEffectAFMBE, ActiveEffectChangeDataAFMBE } from "..";

type _BaseEffectChange<
    TDocument extends ClientDocument = ClientDocument,
    TSystemKey extends string = string,
    TSchemaExtension extends DataSchema = DataSchema,
> = {
    new (
        data?: DeepPartial<SourceFromSchema<EffectChangeSchema & TSchemaExtension>>,
        options?: BaseEffectConstructionContext<TDocument>,
    ): BaseEffectChange<TDocument, TSystemKey, TSchemaExtension>;
    isValidTarget(targetDoc: ClientDocument): targetDoc is TDocument;
};

type BaseEffectConstructionContext<TDocument extends ClientDocument> =
    DataModelConstructionContext<ActiveEffectAFMBE> & {
        target?: TDocument;
    };

type EffectChangeSource<TExtension extends DataSchema> = DeepPartial<Omit<ActiveEffectChangeDataAFMBE, "value">> &
    DeepPartial<SourceFromSchema<TExtension>> & {
        value: string;
    };

type EffectChangeModelProps<TExtension extends DataSchema> = Omit<ActiveEffectChangeDataAFMBE, "key" | "value"> &
    ModelPropsFromSchema<TExtension> & {
        key: string;
        value: string;
    };

type AttributeChangeSchemaExtension = {
    attribute: CreatureAttributeField<true, false>;
};

type AttributeChangeKey = `system.attributes.${CreatureAttributeType}`;

type SecondaryChangeSchemaExtension = {
    attribute: CreatureSecondaryField<true, false>;
};

type SecondaryChangeKey = `system.${CreatureSecondaryType}.max`;

type SpeedChangeSchemaExtension = {};

type SpeedChangeKey = "system.speed.base";

export type {
    _BaseEffectChange,
    AttributeChangeKey,
    AttributeChangeSchemaExtension,
    BaseEffectConstructionContext,
    EffectChangeModelProps,
    EffectChangeSource,
    SecondaryChangeKey,
    SecondaryChangeSchemaExtension,
    SpeedChangeKey,
    SpeedChangeSchemaExtension,
};
