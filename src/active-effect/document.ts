import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import { localize } from "utils";
import {
    _BaseActiveEffectChange,
    ActiveEffectChangeDataAFMBE,
    ActiveEffectType,
    ActiveEffectTypeDataModelAFMBE,
    AttributeActiveEffectChange,
    ModifierActiveEffectChange,
    SecondaryActiveEffectChange,
    SpeedActiveEffectChange,
} from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static BUILTIN_EFFECTS = [
        AttributeActiveEffectChange,
        ModifierActiveEffectChange,
        SecondaryActiveEffectChange,
        SpeedActiveEffectChange,
    ] as const;

    static BUILTIN_EFFECTS_BY_TYPE = R.indexBy(this.BUILTIN_EFFECTS, R.prop("type"));

    static BUILTIN_EFFECTS_BY_KEY = R.pipe(
        this.BUILTIN_EFFECTS,
        R.flatMap((model) => R.map(model.changeKeys, (key: string) => [key, model] as const)),
        R.fromEntries(),
    );

    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: ActiveEffectChangeDataAFMBE,
        options: { replacementData?: Record<string, any>; modifyTarget?: boolean } = {},
    ): Record<string, unknown> {
        const model = this.getBuiltinChangeModelByKey(change.key);
        if (model) {
            if (!model.isValidTargetDocument(targetDoc) || !R.isObjectType(change.value)) return {};

            const current = foundry.utils.getProperty(targetDoc, change.key);
            if (!model.isValidTargetValue(current)) return {};

            try {
                const instance = new model(change, { parent: change.effect });
                if (instance.invalid) return {};

                const update = instance.applyChange(current);
                if (!update) return {};

                if (options.modifyTarget !== false) {
                    foundry.utils.setProperty(targetDoc, change.key, update);
                }

                return { [change.key]: update };
            } catch (error: any) {
                console.error(error);
                return {};
            }
        }

        const item = targetDoc instanceof ItemAFMBE ? targetDoc : (change.effect?.item ?? null);
        const actor = targetDoc instanceof ActorAFMBE ? targetDoc : (change.effect?.actor ?? item?.actor ?? null);
        const origin = item?.isOfType("effect") ? item.system.origin : null;
        // since we allow other type of active effect changes, we provide the same replacementData
        options.replacementData = { actor, item, origin };

        return super.applyChange(targetDoc, change, options);
    }

    static createBuiltinChangeSourceOfType(type: Maybe<string>, options: { strict: true }): ActiveEffectChangeDataAFMBE;
    static createBuiltinChangeSourceOfType(
        type: Maybe<string>,
        options?: { strict?: boolean },
    ): ActiveEffectChangeDataAFMBE | null;
    static createBuiltinChangeSourceOfType(
        type: Maybe<string>,
        options: { strict?: boolean } = {},
    ): ActiveEffectChangeDataAFMBE | null {
        const model = ActiveEffectAFMBE.getBuiltinChangeModelByType(type, options);
        return model ? new model({}).toObject() : null;
    }

    static createEffectWithBuiltinChangeOfType(
        parent: ItemAFMBE,
        type: Maybe<string>,
        options: { mainEffect?: boolean; strict?: boolean } = {},
    ) {
        const changeSource = this.createBuiltinChangeSourceOfType(type, options);
        if (!changeSource) return;

        const source: PreCreate<ActiveEffectSource> = {
            _id: parent.id,
            img: parent.img,
            name: parent.name,
            system: { changes: [changeSource] },
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source], { keepId: options.mainEffect });
    }

    static getBuiltinChangeModelByKey(key: Maybe<string>, options: { strict: true }): _BaseActiveEffectChange;
    static getBuiltinChangeModelByKey(
        key: Maybe<string>,
        options?: { strict?: boolean },
    ): _BaseActiveEffectChange | null;
    static getBuiltinChangeModelByKey(
        key: Maybe<string>,
        { strict }: { strict?: boolean } = {},
    ): _BaseActiveEffectChange | null {
        const model = this.BUILTIN_EFFECTS_BY_KEY[key ?? ""];

        if (strict && !model) {
            throw new Error(`Couldn't find builtin active effect change matching key: ${key}`);
        }

        return (model ?? null) as any;
    }

    static getBuiltinChangeModelByType(type: Maybe<string>, options: { strict: true }): _BaseActiveEffectChange;
    static getBuiltinChangeModelByType(
        type: Maybe<string>,
        options?: { strict?: boolean },
    ): _BaseActiveEffectChange | null;
    static getBuiltinChangeModelByType(
        type: Maybe<string>,
        { strict }: { strict?: boolean } = {},
    ): _BaseActiveEffectChange | null {
        const model = this.BUILTIN_EFFECTS_BY_TYPE[(type ?? "") as ActiveEffectType];

        if (strict && !model) {
            throw new Error(`Couldn't find builtin active effect change of type: ${type}`);
        }

        return (model ?? null) as any;
    }

    async addBuiltinChangeOfType(type: Maybe<string>, options?: { strict?: boolean }): Promise<this | undefined> {
        const changes = this._source.system.changes?.slice() ?? [];
        const source = ActiveEffectAFMBE.createBuiltinChangeSourceOfType(type, options);

        if (source) {
            changes.push(source);
            return this.update({ "system.changes": changes });
        }
    }

    async removeChangeAtIndex(
        index: number,
        { confirmDialog, deleteEffect }: { confirmDialog?: boolean; deleteEffect?: boolean } = {},
    ): Promise<this | undefined> {
        if (confirmDialog) {
            const confirm = await foundry.applications.api.DialogV2.confirm({
                content: localize("afmbe.effect.confirmDelete.content"),
                window: {
                    title: localize("afmbe.effect.confirmDelete.title"),
                },
            });
            if (!confirm) return;
        }

        const changes = this._source.system.changes?.slice() ?? [];
        if (changes.splice(index, 1).length === 0) return;

        if (deleteEffect && changes.length === 0) {
            return this.delete();
        } else {
            return this.update({ "system.changes": changes });
        }
    }
}

interface ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> {
    get actor(): TParent extends Actor ? TParent : ActorAFMBE | null;
    get changes(): ActiveEffectChangeDataAFMBE[];
    system: ActiveEffectTypeDataModelAFMBE<this>;
}

export { ActiveEffectAFMBE };
