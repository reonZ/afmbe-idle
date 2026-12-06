import { EffectChangeData } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE } from "actor";
import { ValueFieldResolverProcessOptions } from "fields";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import {
    _BaseEffectChange,
    ActiveEffectChangeDataAFMBE,
    ActiveEffectSourceAFMBE,
    ActiveEffectType,
    ActiveEffectTypeDataModelAFMBE,
    AttributeActiveEffectChange,
    CreateActiveEffectOptions,
    ModifierActiveEffectChange,
    SecondaryActiveEffectChange,
    SpeedActiveEffectChange,
} from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static BUILTIN_EFFECTS = [
        AttributeActiveEffectChange,
        SecondaryActiveEffectChange,
        SpeedActiveEffectChange,
        ModifierActiveEffectChange,
    ] as const;

    static BUILTIN_EFFECTS_BY_TYPE = R.indexBy(this.BUILTIN_EFFECTS, R.prop("type"));

    static BUILTIN_EFFECTS_BY_KEY = R.pipe(
        this.BUILTIN_EFFECTS,
        R.flatMap((model) => R.map(model.changeKeys, (key: string) => [key, model] as const)),
        R.fromEntries(),
    );

    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: WithRequired<ActiveEffectChangeDataAFMBE, "key">,
        options?: { replacementData?: Record<string, any>; modifyTarget?: boolean },
    ): Record<string, unknown> {
        const model = this.getBuiltinByKey(change.key);

        if (model) {
            if (!model.isValidTarget(targetDoc)) return {};

            const current = foundry.utils.getProperty(targetDoc, change.key);
            if (!model.isValidTargetValue(current)) return {};

            try {
                const instance = new model(change, { parent: change.effect, strict: true });
                const update = instance.getApplyUpdate(current);
                if (!update) return {};

                const changes = {
                    [change.key]: R.isArray(current) ? current.concat(update) : update,
                };

                if (options?.modifyTarget !== false && update) {
                    foundry.utils.mergeObject(targetDoc, changes);
                }

                return changes;
            } catch (error: any) {
                console.error(error);
                return {};
            }
        }

        return super.applyChange(targetDoc, change, options);
    }

    static createBuiltinChangeSource(type: Maybe<string>): EffectChangeData | null {
        const model = this.getBuiltInByType(type);
        if (!model) return null;

        try {
            const instance = new model({}, { strict: true });
            return instance.toObject();
        } catch (error: any) {
            console.error(error);
            return null;
        }
    }

    static createBuiltinChangeSourceFromData(data: DeepPartial<EffectChangeData> = {}): EffectChangeData | null {
        const model = this.getBuiltinByKey(data.key);
        if (!model) return null;

        try {
            const instance = new model(data, { strict: true });
            return instance.toObject();
        } catch (error: any) {
            console.error(error);
            return null;
        }
    }

    static createBuiltinEffect(
        type: Maybe<string>,
        parent: ItemAFMBE,
        { mainEffect, origin }: CreateActiveEffectOptions = {},
    ) {
        const changeSource = this.createBuiltinChangeSource(type);
        if (!changeSource) return null;

        const { actor, item, token } = origin ?? {};
        const source: PreCreate<ActiveEffectSourceAFMBE> = {
            _id: mainEffect ? parent.id : undefined,
            img: parent.img,
            name: parent.name,
            system: {
                changes: [changeSource],
                origin: {
                    actor: actor instanceof ActorAFMBE ? actor.uuid : actor,
                    item: item instanceof ItemAFMBE ? item.uuid : item,
                    token: token instanceof TokenDocumentAFMBE ? token.uuid : token,
                },
            },
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source], { keepId: !!mainEffect });
    }

    static getBuiltInByType(type: Maybe<string>): _BaseEffectChange | undefined {
        return this.BUILTIN_EFFECTS_BY_TYPE[(type ?? "") as ActiveEffectType] as any;
    }

    static getBuiltinByKey(key: Maybe<string>): _BaseEffectChange | undefined {
        return this.BUILTIN_EFFECTS_BY_KEY[key ?? ""] as any;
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

    addBuiltinChange(type: Maybe<string>): Promise<this | undefined> | undefined {
        const source = ActiveEffectAFMBE.createBuiltinChangeSource(type);
        if (!source) return;

        const changes = this._source.system.changes?.slice() ?? [];
        changes.push(source);
        return this.update({ changes: changes });
    }

    removeChangeAtIndex(index: number): Promise<this | undefined> | undefined {
        const changes = this._source.system.changes?.slice() ?? [];

        if (changes.splice(index, 1).length) {
            return this.update({ changes: changes });
        }
    }
}

interface ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> {
    get actor(): TParent extends Actor ? TParent : ActorAFMBE | null;
    get changes(): ActiveEffectChangeDataAFMBE[];
    system: ActiveEffectTypeDataModelAFMBE<this>;
}

export { ActiveEffectAFMBE };
