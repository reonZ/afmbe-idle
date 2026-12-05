import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { ActiveEffectChangePhase } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE, CREATURE_SECONDARIES, CreatureAFMBE, CreatureSecondaryField, CreatureSecondaryType } from "actor";
import * as R from "remeda";
import { BaseEffectChange } from ".";

class SecondaryActiveEffectChange extends BaseEffectChange<
    CreatureAFMBE,
    SecondaryChangeKey,
    SecondaryChangeSchemaExtension
> {
    static type: "secondary" = "secondary";
    static changeKeys: SecondaryChangeKey[] = R.map(
        CREATURE_SECONDARIES,
        (key): SecondaryChangeKey => `system.${key}.max`,
    );
    static changePhases: ActiveEffectChangePhase[] = ["final"];

    static isValidTarget(targetDoc: ClientDocument): targetDoc is CreatureAFMBE {
        return targetDoc instanceof ActorAFMBE && targetDoc.isOfType("creature");
    }

    static defineSchemaExtension(): SecondaryChangeSchemaExtension {
        return {
            attribute: new CreatureSecondaryField({ required: true, nullable: false }),
        };
    }

    protected getApplyData(): number | void {
        const current = this.getTargetCurrentValue();

        if (R.isNumber(current) && Number.isFinite(current)) {
            return current + this.resolveValue({ step: 1 });
        }
    }
}

interface SecondaryActiveEffectChange extends ModelPropsFromSchema<
    EffectChangeSchema & SecondaryChangeSchemaExtension
> {}

type SecondaryChangeSchemaExtension = {
    attribute: CreatureSecondaryField<true, false>;
};

type SecondaryChangeKey = `system.${CreatureSecondaryType}.max`;

export { SecondaryActiveEffectChange };
