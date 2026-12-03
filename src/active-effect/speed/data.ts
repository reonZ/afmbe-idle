import { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { SpeedChangeKey, SpeedChangeSchemaExtension } from ".";
import {
    ActiveEffectAFMBE,
    ActiveEffectChangeDataAFMBE,
    ActiveEffectTypeDataModelAFMBE,
    EffectChangeValueOptions,
} from "..";

class SpeedEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, SpeedChangeSchemaExtension, SpeedChangeKey, "final"> {
    static defineChangeSchemaExtension(): SpeedChangeSchemaExtension {
        return {};
    }

    static get systemKeys(): SpeedChangeKey[] {
        return ["system.speed.base"];
    }

    static get allowedPhases(): ["final"] {
        return ["final"];
    }

    static get allowedTypes(): ActiveEffectChangeType[] {
        return ["add", "multiply"];
    }

    get fieldKeys(): string[] {
        return ["value"];
    }

    getValueOptions(change: ActiveEffectChangeDataAFMBE<SpeedChangeSchemaExtension>): EffectChangeValueOptions {
        return { step: change.type === "add" ? 1 : undefined };
    }

    computeKey(change: ActiveEffectChangeDataAFMBE<SpeedChangeSchemaExtension>): SpeedChangeKey {
        return "system.speed.base";
    }

    computePhase(change: ActiveEffectChangeDataAFMBE<SpeedChangeSchemaExtension>): "final" {
        return "final";
    }
}

export { SpeedEffectTypeDataModel };
