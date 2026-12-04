import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ActorAFMBE } from "actor";
import { ValueFieldResolverProcessOptions } from "fields";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectTypeDataModelAFMBE,
    AttributeChangeData,
    EFFECT_ATTRIBUTE_KEYS,
    SpeedChangeData,
} from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: ActiveEffectChangeDataAFMBE,
        options?: { replacementData?: Record<string, any>; modifyTarget?: boolean },
    ): Record<string, unknown> {
        if (targetDoc instanceof ActorAFMBE) {
            return this.applyActorChange(targetDoc, change, options);
        }

        return super.applyChange(targetDoc, change, options);
    }

    static applyActorChange(
        actor: ActorAFMBE,
        change: ActiveEffectChangeDataAFMBE,
        options: { modifyTarget?: boolean } = {},
    ): Record<string, unknown> {
        if (!change.key) return {};

        const changes: Record<string, any> = {};
        const current = foundry.utils.getProperty(actor, change.key);

        if (isAttributeChange(change)) {
            this.applyAttributeChange(actor, current, change, changes);
        } else if (isSpeedChange(change)) {
            this.applySpeedChange(actor, current, change, changes);
        } else {
            // we don't block any other type (who knows)
            return super.applyChange(actor, change, options);
        }

        if (options.modifyTarget) {
            foundry.utils.mergeObject(actor, changes);
        }

        return changes;
    }

    // primary & secondary update
    static applyAttributeChange(
        actor: ActorAFMBE,
        current: unknown,
        change: AttributeChangeData,
        changes: Record<string, any>,
    ) {
        if (actor.isOfType("creature") && change.type === "add" && R.isNumber(current) && Number.isFinite(current)) {
            changes[change.key] = current + this.resolveValue(change, { step: 1 });
        }
    }

    static applySpeedChange(
        actor: ActorAFMBE,
        current: unknown,
        change: SpeedChangeData,
        changes: Record<string, any>,
    ) {
        if (!actor.isOfType("creature") || !R.isNumber(current) || !Number.isFinite(current)) return;

        const value = this.resolveValue(change);

        if (change.type === "add") {
            changes[change.key] = current + value;
        } else if (change.type === "multiply") {
            changes[change.key] = current * value;
        }
    }

    static resolveValue(
        change: ActiveEffectChangeDataAFMBE,
        processOptions?: ValueFieldResolverProcessOptions,
        replacementData?: Record<string, any>,
    ): number {
        return game.afmbe.fields.resolver.resolve(change.value, {
            processOptions,
            replacementData:
                replacementData ??
                game.afmbe.fields.resolver.createReplacementData({
                    actor: change.effect?.actor,
                    item: change.effect?.item,
                    origin: change.effect?.system.origin,
                }),
        });
    }
}

function isAttributeChange(change: ActiveEffectChangeData): change is AttributeChangeData {
    return R.isIncludedIn(change.key, EFFECT_ATTRIBUTE_KEYS);
}

function isSpeedChange(change: ActiveEffectChangeData): change is SpeedChangeData {
    return change.key === "system.speed.base";
}

interface ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> {
    get actor(): TParent extends Actor ? TParent : ActorAFMBE | null;
    system: ActiveEffectTypeDataModelAFMBE<this>;
}

export { ActiveEffectAFMBE };
