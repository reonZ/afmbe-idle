import { ActorAFMBE } from "actor";
import { ValueFieldResolverProcessOptions } from "fields";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import {
    _BaseEffectChange,
    ActiveEffectChangeDataAFMBE,
    ActiveEffectTypeDataModelAFMBE,
    AttributeActiveEffectChange,
    SecondaryActiveEffectChange,
} from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static BUILTIN_EFFECTS = [AttributeActiveEffectChange, SecondaryActiveEffectChange] as const;

    static BUILTIN_EFFECTS_BY_TYPE = R.indexBy(this.BUILTIN_EFFECTS, R.prop("type"));

    static BUILTIN_EFFECTS_BY_KEY = R.pipe(
        this.BUILTIN_EFFECTS,
        R.flatMap((model) => R.map(model.changeKeys, (key: string) => [key, model] as const)),
        R.fromEntries(),
    );

    static getBuiltinByKey(key: Maybe<string>): _BaseEffectChange | undefined {
        return this.BUILTIN_EFFECTS_BY_KEY[key ?? ""] as any;
    }

    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: ActiveEffectChangeDataAFMBE,
        options?: { replacementData?: Record<string, any>; modifyTarget?: boolean },
    ): Record<string, unknown> {
        const model = this.getBuiltinByKey(change.key);

        if (model) {
            try {
                const instance = new model(change, { parent: change.effect, strict: true });
                const changes = instance.applyChange(targetDoc, options);
                return changes;
            } catch (error: any) {
                console.error(error);
                return {};
            }
        }

        return super.applyChange(targetDoc, change, options);
    }

    //     static applyModifierChange(
    //         actor: ActorAFMBE,
    //         current: unknown,
    //         change: ModifierChangeData,
    //         changes: Record<string, any>,
    //     ) {
    //         if (change.type !== "add" || !actor.isOfType("creature") || !R.isArray(current)) return;
    //
    //         const data = foundry.utils.deepClone(change);
    //         const modifier = new CreatureModifier(data, {
    //             actor,
    //             item: change.effect?.item,
    //             origin: change.effect?.system.origin,
    //         });
    //
    //         changes[change.key] = current.concat(modifier);
    //     }
    //
    //     static applySpeedChange(
    //         actor: ActorAFMBE,
    //         current: unknown,
    //         change: SpeedChangeData,
    //         changes: Record<string, any>,
    //     ) {
    //         if (!actor.isOfType("creature") || !R.isNumber(current) || !Number.isFinite(current)) return;
    //
    //         const value = this.resolveValue(change);
    //
    //         if (change.type === "add") {
    //             changes[change.key] = current + value;
    //         } else if (change.type === "multiply") {
    //             changes[change.key] = current * value;
    //         }
    //     }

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

interface ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> {
    get actor(): TParent extends Actor ? TParent : ActorAFMBE | null;
    system: ActiveEffectTypeDataModelAFMBE<this>;
}

export { ActiveEffectAFMBE };
