import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import { localize } from "utils";
import { ActiveEffectTypeId, AttributeActiveEffectType, ModifierActiveEffectType } from ".";

class ActiveEffectAFMBE<TParent extends ActorAFMBE | ItemAFMBE | null = ActorAFMBE | ItemAFMBE | null> extends foundry
    .documents.ActiveEffect<TParent> {
    static BUILTIN_TYPES = [new AttributeActiveEffectType(), new ModifierActiveEffectType()] as const;
    static BUILTIN_TYPES_BY_ID = R.indexBy(this.BUILTIN_TYPES, R.prop("id"));
    static BUILTIN_TYPES_BY_KEY = R.pipe(
        this.BUILTIN_TYPES,
        R.flatMap((effect) => {
            return R.map(effect.keys, (key) => [key, effect] as const);
        }),
        R.fromEntries(),
    );

    static applyChange(
        targetDoc: ActorAFMBE | ItemAFMBE | TokenDocumentAFMBE,
        change: ActiveEffectChangeData,
        options: { replacementData?: Record<string, any>; modifyTarget?: boolean } = {},
    ): Record<string, unknown> {
        const actor = targetDoc instanceof ActorAFMBE ? targetDoc : targetDoc.actor;
        const item = targetDoc instanceof ItemAFMBE ? targetDoc : null;
        const token = targetDoc instanceof TokenDocumentAFMBE ? targetDoc : (actor?.token ?? null);
        const origin = item?.isOfType("effect") ? item.system.origin : null;

        // we use @actor, @item, @origin and @token replacement data instead of just the target's
        options.replacementData = { actor, item, origin, token };

        return super.applyChange(targetDoc, change, options);
    }

    static async createEffectOfType<K extends ActiveEffectTypeId>(id: K, parent: ItemAFMBE): Promise<ItemAFMBE[]> {
        return this.BUILTIN_TYPES_BY_ID[id]?.createActiveEffect(parent) ?? [];
    }

    static updateEffectChangeSource(parent: ItemAFMBE, change: ActiveEffectChangeData, value: any) {
        const effect = ActiveEffectAFMBE.BUILTIN_TYPES_BY_KEY[change.key ?? ""];
        effect?.updateSource(parent, change, value);
    }

    updateChange(index: number, value: any): Promise<this | undefined> | undefined {
        const changes = this._source.system.changes?.slice() ?? [];
        const change = changes.at(index);

        if (change) {
            change.value = value;
            return this.update({ "system.changes": changes });
        }
    }

    async confirmDeleteChange(index: number): Promise<this | undefined> {
        const change = this.changes.at(index);
        const effectType = ActiveEffectAFMBE.BUILTIN_TYPES_BY_KEY[change?.key ?? ""];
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
