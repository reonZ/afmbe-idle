import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ActorAFMBE, CreatureAFMBE } from "actor";
import * as R from "remeda";
import { BaseEffectChange, EffectChangeModelProps, SpeedChangeKey, SpeedChangeSchemaExtension } from ".";

class SpeedActiveEffectChange extends BaseEffectChange<CreatureAFMBE, SpeedChangeKey, SpeedChangeSchemaExtension> {
    static type: "speed" = "speed";
    static changeKeys: SpeedChangeKey[] = ["system.speed.base"];
    static changePhases: ActiveEffectChangePhase[] = ["final"];
    static changeTypes: ActiveEffectChangeType[] = ["add", "multiply"];

    static isValidTarget(targetDoc: ClientDocument): targetDoc is CreatureAFMBE {
        return targetDoc instanceof ActorAFMBE && targetDoc.isOfType("creature");
    }

    protected getApplyData(current: unknown): number | void {
        if (!R.isNumber(current) || !Number.isFinite(current)) return;

        const value = this.resolveValue();

        if (this.type === "add") {
            return current + value;
        } else if (this.type === "multiply") {
            return current * value;
        }
    }
}

interface SpeedActiveEffectChange extends EffectChangeModelProps<SpeedChangeSchemaExtension> {}

export { SpeedActiveEffectChange };
