import { CREATURE_ATTRIBUTES, CreatureAFMBE, CreatureAttributeField } from "actor";
import { ValueFieldResolverProcessOptions } from "fields";
import * as R from "remeda";
import { ActiveEffectChangeModelProps, AttributeChangeKey, AttributeChangeSchemaExtension, BaseEffectChange } from ".";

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

    static fieldKeys: string[] = ["attribute", "value"];

    static defineExtensionSchema(): AttributeChangeSchemaExtension {
        return {
            attribute: new CreatureAttributeField({ required: true, nullable: false }),
        };
    }

    getApplyUpdate(current: number): number {
        return current + this.resolveValue();
    }

    getValueProcessOptions(): ValueFieldResolverProcessOptions {
        return { step: 1 };
    }
}

interface AttributeActiveEffectChange extends ActiveEffectChangeModelProps<AttributeChangeSchemaExtension> {}

export { AttributeActiveEffectChange };
