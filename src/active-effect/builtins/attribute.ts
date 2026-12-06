import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { ActorAFMBE, CREATURE_ATTRIBUTES, CreatureAFMBE, CreatureAttributeField } from "actor";
import * as R from "remeda";
import { AttributeChangeKey, AttributeChangeSchemaExtension, BaseEffectChange, EffectChangeModelProps } from ".";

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

    protected getApplyData(current: unknown): number | void {
        if (R.isNumber(current) && Number.isFinite(current)) {
            return current + this.resolveValue({ step: 1 });
        }
    }
}

interface AttributeActiveEffectChange extends EffectChangeModelProps<AttributeChangeSchemaExtension> {}

export { AttributeActiveEffectChange };
