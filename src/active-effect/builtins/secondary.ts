import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { ActiveEffectChangePhase } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ActorAFMBE, CREATURE_SECONDARIES, CreatureAFMBE, CreatureSecondaryField } from "actor";
import * as R from "remeda";
import { BaseEffectChange, EffectChangeModelProps, SecondaryChangeKey, SecondaryChangeSchemaExtension } from ".";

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

    protected getApplyData(current: unknown): number | void {
        if (R.isNumber(current) && Number.isFinite(current)) {
            return current + this.resolveValue({ step: 1 });
        }
    }
}

interface SecondaryActiveEffectChange extends EffectChangeModelProps<SecondaryChangeSchemaExtension> {}

export { SecondaryActiveEffectChange };
