import { CREATURE_ATTRIBUTES, CreatureAttributeField } from "actor";
import * as R from "remeda";
import { AttributeChangeKey, AttributeChangeSchemaExtension } from ".";
import { ActiveEffectAFMBE, ActiveEffectChangeDataAFMBE, ActiveEffectTypeDataModelAFMBE } from "..";

class AttributeEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, AttributeChangeSchemaExtension, AttributeChangeKey, "initial"> {
    static defineChangeSchemaExtension(): AttributeChangeSchemaExtension {
        return {
            attribute: new CreatureAttributeField({ nullable: false, required: true }),
        };
    }

    static get systemKeys(): AttributeChangeKey[] {
        return R.map(CREATURE_ATTRIBUTES, (key) => `system.attributes.${key}` as const);
    }

    static get allowedPhases(): ["initial"] {
        return ["initial"];
    }

    get fieldKeys(): string[] {
        return ["attribute", "value"];
    }

    computeKey(change: ActiveEffectChangeDataAFMBE<AttributeChangeSchemaExtension>): AttributeChangeKey {
        return `system.attributes.${change.attribute}`;
    }

    computePhase(change: ActiveEffectChangeDataAFMBE<AttributeChangeSchemaExtension>): "initial" {
        return "initial";
    }
}

export { AttributeEffectTypeDataModel };
