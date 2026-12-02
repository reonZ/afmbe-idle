import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import { localize } from "utils";
import {
    ActiveEffectTypeAFMBE,
    ActiveEffectTypeId,
    AttributeActiveEffectType,
    ModifierActiveEffectType,
    SecondaryActiveEffectType,
    SpeedActiveEffectType,
} from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static #BUILTIN_TYPES = [
        new AttributeActiveEffectType(),
        new ModifierActiveEffectType(),
        new SecondaryActiveEffectType(),
        new SpeedActiveEffectType(),
    ] as const;

    static #BUILTIN_TYPES_BY_ID: Partial<Record<ActiveEffectTypeId, ActiveEffectTypeAFMBE>> = R.indexBy(
        this.#BUILTIN_TYPES,
        R.prop("id"),
    );

    static #BUILTIN_TYPES_BY_KEY: Record<string, ActiveEffectTypeAFMBE> = R.pipe(
        this.#BUILTIN_TYPES,
        R.flatMap((effect) => {
            return R.map(effect.systemKeys, (key) => [key, effect] as const);
        }),
        R.fromEntries(),
    );

    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: ActiveEffectChangeData,
        options: { replacementData?: Record<string, any>; modifyTarget?: boolean } = {},
    ): Record<string, unknown> {
        const actor = targetDoc instanceof ActorAFMBE ? targetDoc : targetDoc.actor;
        const item = targetDoc instanceof ItemAFMBE ? targetDoc : change.effect?.item;
        const token = targetDoc instanceof TokenDocumentAFMBE ? targetDoc : (actor?.token ?? null);
        const origin = item?.isOfType("effect") ? item.system.origin : null;

        // we use @actor, @item, @origin and @token replacement data instead of just the target's
        options.replacementData = { actor, item, origin, token };

        const effectType = this.getEffectTypeFromChange(change);

        if (effectType) {
            if (!(targetDoc instanceof ActorAFMBE)) return {};

            const processed = effectType.processApplyChange(change as any);
            return super.applyChange(targetDoc, processed, options);
        }

        return super.applyChange(targetDoc, change, options);
    }

    static async createEffectOfType<K extends ActiveEffectTypeId>(id: K, parent: ItemAFMBE): Promise<ItemAFMBE[]> {
        const effectType = this.getEffectTypeById(id);
        const changeSource = effectType?.createChangeSource(parent);
        const source: PreCreate<ActiveEffectSource> = {
            name: parent.name,
            system: {
                changes: changeSource ? [changeSource] : [],
            },
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source]);
    }

    static getEffectTypeById(id: ActiveEffectTypeId): ActiveEffectTypeAFMBE | undefined {
        return this.#BUILTIN_TYPES_BY_ID[id];
    }

    static getEffectTypeByKey(key: Maybe<string>): ActiveEffectTypeAFMBE | undefined {
        return this.#BUILTIN_TYPES_BY_KEY[key ?? ""];
    }

    static getEffectTypeFromChange(change: Maybe<ActiveEffectChangeData>): ActiveEffectTypeAFMBE | undefined {
        return this.#BUILTIN_TYPES_BY_KEY[change?.key ?? ""];
    }

    static updateEffectChangeSource(change: ActiveEffectChangeData, value: any) {
        const effect = ActiveEffectAFMBE.getEffectTypeFromChange(change);

        if (effect) {
            const cleaned = effect.cleanValue(value);
            effect.updateChangeData(change, cleaned);
        }
    }

    async confirmDeleteChange(index: number): Promise<this | undefined> {
        const change = this.changes.at(index);
        const effectType = ActiveEffectAFMBE.getEffectTypeFromChange(change);
        if (!effectType) return;

        const type = localize(effectType.title);
        const result = await foundry.applications.api.DialogV2.confirm({
            content: localize("afmbe.effect.confirmDelete.content"),
            window: {
                title: localize("afmbe.effect.confirmDelete.title", { type }),
            },
        });

        if (!result) return;

        if (this.changes.length <= 1) {
            return this.delete();
        }

        const changes = this._source.system.changes?.slice() ?? [];
        const [removed] = changes.splice(index, 1);

        if (removed) {
            return this.update({ "system.changes": changes });
        }
    }
}

export { ActiveEffectAFMBE };
