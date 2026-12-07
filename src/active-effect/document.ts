import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import { localize } from "utils";
import {
    ActiveEffectChangeDataAFMBE,
    ActiveEffectType,
    ActiveEffectTypeDataModelAFMBE,
    BaseActiveEffectChange,
    ModifierActiveEffectChange,
} from ".";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static BUILTIN_EFFECTS = [ModifierActiveEffectChange] as const;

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
        const item = targetDoc instanceof ItemAFMBE ? targetDoc : (change.effect?.item ?? null);
        const actor = targetDoc instanceof ActorAFMBE ? targetDoc : (change.effect?.actor ?? item?.actor ?? null);
        const origin = item?.isOfType("effect") ? item.system.origin : null;

        options.replacementData = { actor, item, origin };

        return super.applyChange(targetDoc, change, options);
    }

    static createEffectWithBuiltinChangeOfType(
        parent: ItemAFMBE,
        type: Maybe<string>,
        options: { mainEffect?: boolean; strict?: boolean } = {},
    ) {
        const changeSource = this.getBuiltinChangeSourceOfType(type, options);
        if (!changeSource) return;

        const source: PreCreate<ActiveEffectSource> = {
            _id: parent.id,
            img: parent.img,
            name: parent.name,
            system: { changes: [changeSource] },
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source], { keepId: options.mainEffect });
    }

    static getBuiltinChangeModelByKey(key: Maybe<string>, options: { strict: true }): typeof BaseActiveEffectChange;
    static getBuiltinChangeModelByKey(
        key: Maybe<string>,
        options?: { strict?: boolean },
    ): typeof BaseActiveEffectChange | null;
    static getBuiltinChangeModelByKey(key: Maybe<string>, { strict }: { strict?: boolean } = {}) {
        const model = this.BUILTIN_EFFECTS_BY_KEY[key ?? ""];

        if (strict && !model) {
            throw new Error(`Couldn't find builtin active effect change matching key: ${key}`);
        }

        return (model ?? null) as typeof BaseActiveEffectChange | null;
    }

    static getBuiltinChangeModelByType(type: Maybe<string>, options: { strict: true }): typeof BaseActiveEffectChange;
    static getBuiltinChangeModelByType(
        type: Maybe<string>,
        options?: { strict?: boolean },
    ): typeof BaseActiveEffectChange | null;
    static getBuiltinChangeModelByType(type: Maybe<string>, { strict }: { strict?: boolean } = {}) {
        const model = this.BUILTIN_EFFECTS_BY_TYPE[(type ?? "") as ActiveEffectType];

        if (strict && !model) {
            throw new Error(`Couldn't find builtin active effect change of type: ${type}`);
        }

        return (model ?? null) as typeof BaseActiveEffectChange | null;
    }

    static getBuiltinChangeSourceOfType(type: Maybe<string>, options: { strict: true }): ActiveEffectChangeDataAFMBE;
    static getBuiltinChangeSourceOfType(
        type: Maybe<string>,
        options?: { strict?: boolean },
    ): ActiveEffectChangeDataAFMBE | null;
    static getBuiltinChangeSourceOfType(
        type: Maybe<string>,
        options: { strict?: boolean } = {},
    ): ActiveEffectChangeDataAFMBE | null {
        const model = ActiveEffectAFMBE.getBuiltinChangeModelByType(type, options);
        return model ? new model({}, options).toObject() : null;
    }

    async addBuiltinChangeOfType(type: Maybe<string>, options?: { strict?: boolean }): Promise<this | undefined> {
        const changes = this._source.system.changes?.slice() ?? [];
        const source = ActiveEffectAFMBE.getBuiltinChangeSourceOfType(type, options);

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
