import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { CREATURE_ATTRIBUTES, CreatureAttributeField } from "actor";
import { ResolvableValueField } from "fields";
import * as R from "remeda";
import { ActiveEffectChangeFieldKey, AttributeChangeKey, AttributeEffectValueSchema, BaseActiveEffectChange } from ".";

class AttributeActiveEffectChange extends BaseActiveEffectChange<AttributeEffectValueSchema> {
    static type: "attribute" = "attribute";
    static fieldKeys: ActiveEffectChangeFieldKey<AttributeEffectValueSchema>[] = ["value.attribute", "value.value"];
    static changeKeys: AttributeChangeKey[] = R.map(
        CREATURE_ATTRIBUTES,
        (key): AttributeChangeKey => `system.attributes.${key}`,
    );

    static defineValueSchema(): AttributeEffectValueSchema {
        return {
            attribute: new CreatureAttributeField({ required: true, nullable: false }),
            value: new ResolvableValueField(),
        };
    }

    validateSource(source: this["_source"]): void {
        source.key = `system.attributes.${source.value.attribute}` satisfies AttributeChangeKey;
    }
}

interface AttributeActiveEffectChange {
    value: ModelPropsFromSchema<AttributeEffectValueSchema>;
}

export { AttributeActiveEffectChange };
