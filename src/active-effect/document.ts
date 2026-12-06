import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeDataModelAFMBE } from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    //     static BUILTIN_EFFECTS = [
    //         AttributeActiveEffectChange,
    //         SecondaryActiveEffectChange,
    //         SpeedActiveEffectChange,
    //         ModifierActiveEffectChange,
    //     ] as const;
    //
    //     static BUILTIN_EFFECTS_BY_TYPE = R.indexBy(this.BUILTIN_EFFECTS, R.prop("type"));
    //
    //     static BUILTIN_EFFECTS_BY_KEY = R.pipe(
    //         this.BUILTIN_EFFECTS,
    //         R.flatMap((model) => R.map(model.changeKeys, (key: string) => [key, model] as const)),
    //         R.fromEntries(),
    //     );

    //     static applyChange(
    //         targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
    //         change: WithRequired<ActiveEffectChangeDataAFMBE, "key">,
    //         options?: { replacementData?: Record<string, any>; modifyTarget?: boolean },
    //     ): Record<string, unknown> {
    //         const model = this.getBuiltinByKey(change.key);
    //
    //         if (model) {
    //             if (!model.isValidTarget(targetDoc)) return {};
    //
    //             const current = foundry.utils.getProperty(targetDoc, change.key);
    //             if (!model.isValidTargetValue(current)) return {};
    //
    //             try {
    //                 const instance = new model(change, { parent: change.effect, strict: true });
    //                 const update = instance.getApplyUpdate(current);
    //                 if (!update) return {};
    //
    //                 const changes = {
    //                     [change.key]: R.isArray(current) ? current.concat(update) : update,
    //                 };
    //
    //                 if (options?.modifyTarget !== false && update) {
    //                     foundry.utils.mergeObject(targetDoc, changes);
    //                 }
    //
    //                 return changes;
    //             } catch (error: any) {
    //                 console.error(error);
    //                 return {};
    //             }
    //         }
    //
    //         return super.applyChange(targetDoc, change, options);
    //     }

    //     static getBuiltInByType(type: Maybe<string>): _BaseEffectChange | undefined {
    //         return this.BUILTIN_EFFECTS_BY_TYPE[(type ?? "") as ActiveEffectType] as any;
    //     }
    //
    //     static getBuiltinByKey(key: Maybe<string>): _BaseEffectChange | undefined {
    //         return this.BUILTIN_EFFECTS_BY_KEY[key ?? ""] as any;
    //     }

    // static resolveValue(
    //     change: ActiveEffectChangeDataAFMBE,
    //     processOptions?: ValueFieldResolverProcessOptions,
    //     replacementData?: Record<string, any>,
    // ): number {
    //     return game.afmbe.fields.resolver.resolve(change.value, {
    //         processOptions,
    //         replacementData:
    //             replacementData ??
    //             game.afmbe.fields.resolver.createReplacementData({
    //                 actor: change.effect?.actor,
    //                 item: change.effect?.item,
    //                 origin: change.effect?.system.origin,
    //             }),
    //     });
    // }
}

interface ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> {
    get actor(): TParent extends Actor ? TParent : ActorAFMBE | null;
    get changes(): ActiveEffectChangeDataAFMBE[];
    system: ActiveEffectTypeDataModelAFMBE<this>;
}

export { ActiveEffectAFMBE };
