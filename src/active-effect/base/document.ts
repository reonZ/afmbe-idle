import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import { type ActiveEffectChangeDataAFMBE, ActiveEffectTypeDataModelAFMBE, EffectInstances, EffectType } from ".";
import { ActiveEffectTypeDataModel } from "@7h3laughingman/foundry-types/client/data/_module.mjs";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: ActiveEffectChangeDataAFMBE,
        options?: { replacementData?: Record<string, any>; modifyTarget?: boolean },
    ): Record<string, unknown> {
        if (change.effect?.hasBuiltinSystem()) {
            if (!change.key || !(targetDoc instanceof ActorAFMBE)) return {};
            return change.effect.system.applyChange(change);
        }

        return super.applyChange(targetDoc, change, options);
    }

    hasBuiltinSystem(): this is ActiveEffectAFMBE<TParent> & { system: ActiveEffectTypeDataModelAFMBE } {
        return this.system instanceof ActiveEffectTypeDataModelAFMBE;
    }

    isOfType<T extends EffectType>(type: T): this is EffectInstances<this["parent"]>[T] {
        return this.type === type;
    }

    shouldApplyChange(
        change: ActiveEffectChangeDataAFMBE,
        options?: { phase: string; replacementData: Record<string, any> },
    ) {
        return change.phase === options?.phase && (!this.hasBuiltinSystem() || this.system.canApplyChange(change));
    }
}

interface ActiveEffectAFMBE {
    system: ActiveEffectTypeDataModel<this> | ActiveEffectTypeDataModelAFMBE;
}

export { ActiveEffectAFMBE };
