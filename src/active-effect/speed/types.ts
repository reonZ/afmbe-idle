import type { ActorAFMBE } from "actor";
import type { ItemAFMBE } from "item";
import type { SpeedEffectTypeDataModel } from ".";
import type { ActiveEffectAFMBE } from "..";

type SpeedChangeSchemaExtension = {};

type SpeedChangeKey = "system.speed.base";

declare class SpeedActiveEffect<
    TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null,
> extends ActiveEffectAFMBE<TParent> {
    system: SpeedEffectTypeDataModel<this>;
}

export type { SpeedActiveEffect, SpeedChangeKey, SpeedChangeSchemaExtension };
