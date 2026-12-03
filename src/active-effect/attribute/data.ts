import { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { CREATURE_ATTRIBUTES, CreatureAttributeField } from "actor";
import * as R from "remeda";
import { AttributeChangeKey, AttributeChangeSchemaExtension } from ".";
import { ActiveEffectAFMBE, ActiveEffectChangeDataAFMBE, ActiveEffectTypeDataModelAFMBE } from "..";

class AttributeEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, AttributeChangeSchemaExtension, AttributeChangeKey> {
    static defineChangeSchemaExtension(): AttributeChangeSchemaExtension {
        return {
            attribute: new CreatureAttributeField({ nullable: false, required: true }),
        };
    }

    static defineKeys(): AttributeChangeKey[] {
        return R.map(CREATURE_ATTRIBUTES, (key) => `system.attributes.${key}` as const);
    }

    get types(): ActiveEffectChangeType[] {
        return ["add"];
    }

    applyAdd(
        key: AttributeChangeKey,
        current: unknown,
        change: ActiveEffectChangeDataAFMBE<AttributeChangeSchemaExtension>,
        changes: Record<string, any>,
    ) {
        if (R.isNumber(current)) {
            changes[key] = (current ?? 0) + this.resolveValueFromChange(change);
        }
    }

    computeKeyFromChange(change: ActiveEffectChangeDataAFMBE<AttributeChangeSchemaExtension>): AttributeChangeKey {
        return `system.attributes.${change.attribute}`;
    }
}

export { AttributeEffectTypeDataModel };
