import { CREATURE_ATTRIBUTES, CreatureAFMBE, CreatureAttributeField } from "actor";
import * as R from "remeda";
import { AttributeChangeKey, AttributeChangeSchemaExtension, BaseEffectChange, EffectChangeModelProps } from ".";

class AttributeActiveEffectChange extends BaseEffectChange<
    CreatureAFMBE,
    AttributeChangeKey,
    AttributeChangeSchemaExtension,
    number
> {
    static type: "attribute" = "attribute";

    static changeKeys: AttributeChangeKey[] = R.map(
        CREATURE_ATTRIBUTES,
        (key): AttributeChangeKey => `system.attributes.${key}`,
    );

    static defineSchemaExtension(): AttributeChangeSchemaExtension {
        return {
            attribute: new CreatureAttributeField({ required: true, nullable: false }),
        };
    }

    getApplyUpdate(current: number): number {
        return current + this.resolveValue({ step: 1 });
    }
}

interface AttributeActiveEffectChange extends EffectChangeModelProps<AttributeChangeSchemaExtension> {}

export { AttributeActiveEffectChange };
