import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import {
    CREATURE_ATTRIBUTES,
    CreatureAttributeField,
    CreatureAttributeType,
    CreatureModifiersField,
    ModifierValueSchema,
} from "actor";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeAFMBE } from ".";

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
        cleaned.value ||= 1;
        return cleaned;
    }

    createChangeSource(): ActiveEffectChangeDataAFMBE<AttributeEffectData, AttributeEffectSystemKey> {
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
            value: CreatureModifiersField.defineValueSchema(),
        };
    }

    processApplyChange(
        change: WithRequired<ActiveEffectChangeDataAFMBE<AttributeEffectData, AttributeEffectSystemKey>, "priority">,
    ): ActiveEffectChangeData {
        return {
            ...change,
            value: R.isNumber(change.value) ? change.value : change.value.value,
        };
    }

    updateChangeData(change: ActiveEffectChangeData, value: AttributeEffectData) {
        super.updateChangeData(change, value);
        change.key = `system.attributes.${value.attribute}` satisfies AttributeEffectSystemKey;
    }
}

type AttributeEffectFieldKey = keyof AttributeEffectSchema;

type AttributeEffectSystemKey = `system.attributes.${CreatureAttributeType}`;

type AttributeEffectSchema = {
    attribute: CreatureAttributeField<true, false>;
    value: ModifierValueSchema;
};

type AttributeEffectData = SourceFromSchema<AttributeEffectSchema>;

export { AttributeActiveEffectType };
