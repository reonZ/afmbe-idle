import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { CREATURE_ATTRIBUTES, CreatureAttributeField } from "actor";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeAFMBE } from ".";
import fields = foundry.data.fields;

class AttributeActiveEffectType extends ActiveEffectTypeAFMBE<AttributeEffectSchema, AttributeEffectFieldKey> {
    get id(): "attributeBoost" {
        return "attributeBoost";
    }

    get systemKeys(): `system.${string}`[] {
        return R.map(CREATURE_ATTRIBUTES, (key) => `system.attributes.${key}` as const);
    }

    get fieldKeys(): AttributeEffectFieldKey[] {
        return ["attribute", "value"];
    }

    cleanValue(value: DeepPartial<AttributeEffectData>): AttributeEffectData {
        const cleaned = super.cleanValue(value);
        cleaned.value ||= 1;
        return cleaned;
    }

    createChangeSource(): ActiveEffectChangeDataAFMBE<AttributeEffectData> {
        const value = this.cleanValue({});
        return {
            key: `system.attributes.${value.attribute}`,
            phase: "initial",
            type: "add",
            value,
        };
    }

    defineSchema(): AttributeEffectSchema {
        return {
            attribute: new CreatureAttributeField({ nullable: false, required: true }),
            value: new fields.NumberField({
                required: true,
                nullable: false,
                initial: 1,
                integer: true,
                label: "afmbe.effect.value",
            }),
        };
    }

    updateChangeData(change: ActiveEffectChangeData, value: AttributeEffectData) {
        super.updateChangeData(change, value);
        change.key = `system.attributes.${value.attribute}`;
    }
}

type AttributeEffectFieldKey = keyof AttributeEffectSchema;

type AttributeEffectSchema = {
    attribute: CreatureAttributeField<true, false>;
    value: fields.NumberField<number, number, true, false, true>;
};

type AttributeEffectData = SourceFromSchema<AttributeEffectSchema>;

export { AttributeActiveEffectType };
