import { CREATURE_ATTRIBUTES, CreatureAttributeField } from "actor";
import { AttributeChangeSchema } from ".";
import { ActiveEffectAFMBE, ActiveEffectTypeDataModelAFMBE } from "..";
import * as R from "remeda";

class AttributeEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, AttributeChangeSchema> {
    static defineChangeSchemaExtension(): AttributeChangeSchema {
        return {
            attribute: new CreatureAttributeField({ nullable: false, required: true }),
        };
    }

    get keys(): string[] {
        return R.map(CREATURE_ATTRIBUTES, (key) => `system.attributes.${key}` as const);
    }
}

export { AttributeEffectTypeDataModel };
