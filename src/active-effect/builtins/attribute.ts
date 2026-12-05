import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE, CREATURE_ATTRIBUTES, CreatureAFMBE, CreatureAttributeField, CreatureAttributeType } from "actor";
import * as R from "remeda";
import { BaseEffectChange } from ".";

class AttributeActiveEffectChange extends BaseEffectChange<
    CreatureAFMBE,
    AttributeChangeKey,
    AttributeChangeSchemaExtension
> {
    static type: "attribute" = "attribute";
    static changeKeys: AttributeChangeKey[] = R.map(
        CREATURE_ATTRIBUTES,
        (key): AttributeChangeKey => `system.attributes.${key}`,
    );

    static isValidTarget(targetDoc: ClientDocument): targetDoc is CreatureAFMBE {
        return targetDoc instanceof ActorAFMBE && targetDoc.isOfType("creature");
    }

    static defineSchemaExtension(): AttributeChangeSchemaExtension {
        return {
            attribute: new CreatureAttributeField({ required: true, nullable: false }),
        };
    }

    protected getApplyData(): number | void {
        const current = this.getTargetCurrentValue();

        if (R.isNumber(current) && Number.isFinite(current)) {
            return current + this.resolveValue({ step: 1 });
        }
    }
}

interface AttributeActiveEffectChange extends ModelPropsFromSchema<
    EffectChangeSchema & AttributeChangeSchemaExtension
> {}

type AttributeChangeSchemaExtension = {
    attribute: CreatureAttributeField<true, false>;
};

type AttributeChangeKey = `system.attributes.${CreatureAttributeType}`;

export { AttributeActiveEffectChange };
