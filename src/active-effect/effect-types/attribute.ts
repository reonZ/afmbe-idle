import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { CREATURE_ATTRIBUTES, CreatureAttributeField, CreatureAttributeType } from "actor";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeAFMBE } from ".";
import { ResolvableStringField } from "fields";

class AttributeActiveEffectType extends ActiveEffectTypeAFMBE<
    AttributeEffectSchema,
    AttributeEffectFieldKey,
    AttributeEffectSystemKey
> {
    get id(): "attributeBoost" {
        return "attributeBoost";
    }

    get systemKeys(): AttributeEffectSystemKey[] {
        return R.map(CREATURE_ATTRIBUTES, (key) => `system.attributes.${key}` as const);
    }

    get fieldKeys(): AttributeEffectFieldKey[] {
        return ["attribute", "value"];
    }

    cleanValue(value: DeepPartial<AttributeEffectData>): AttributeEffectData {
        const cleaned = super.cleanValue(value);
        cleaned.value ||= "1";
        return cleaned;
    }

    createChangeSource(): ActiveEffectChangeDataAFMBE<AttributeEffectData, AttributeEffectSystemKey> {
        const value = this.cleanValue({});
        return {
            key: this.getKeyFromValue(value),
            phase: "initial",
            type: "add",
            value,
        };
    }

    defineSchema(): AttributeEffectSchema {
        return {
            attribute: new CreatureAttributeField({ nullable: false, required: true }),
            value: new ResolvableStringField(),
        };
    }

    getKeyFromValue(value: AttributeEffectData): AttributeEffectSystemKey {
        return `system.attributes.${value.attribute}`;
    }

    updateChangeData(change: ActiveEffectChangeData, value: AttributeEffectData) {
        super.updateChangeData(change, value);
        change.key = this.getKeyFromValue(value);
    }
}

type AttributeEffectFieldKey = keyof AttributeEffectSchema;

type AttributeEffectSystemKey = `system.attributes.${CreatureAttributeType}`;

type AttributeEffectSchema = {
    attribute: CreatureAttributeField<true, false>;
    value: ResolvableStringField;
};

type AttributeEffectData = SourceFromSchema<AttributeEffectSchema>;

export { AttributeActiveEffectType };
