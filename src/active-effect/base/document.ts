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

    //     static async createEffectOfType<K extends ActiveEffectTypeId>(id: K, parent: ItemAFMBE): Promise<ItemAFMBE[]> {
    //         const effectType = this.getEffectTypeById(id);
    //         const changeSource = effectType?.createChangeSource(parent);
    //         const source: PreCreate<ActiveEffectSource> = {
    //             name: parent.name,
    //             system: {
    //                 changes: changeSource ? [changeSource] : [],
    //             },
    //         };
    //
    //         return parent.createEmbeddedDocuments("ActiveEffect", [source]);
    //     }
    //     async confirmDeleteChange(index: number): Promise<this | undefined> {
    //         const change = this.changes.at(index);
    //         const effectType = ActiveEffectAFMBE.getEffectTypeFromChange(change);
    //         if (!effectType) return;
    //
    //         const type = localize(effectType.title);
    //         const result = await foundry.applications.api.DialogV2.confirm({
    //             content: localize("afmbe.effect.confirmDelete.content"),
    //             window: {
    //                 title: localize("afmbe.effect.confirmDelete.title", { type }),
    //             },
    //         });
    //
    //         if (!result) return;
    //
    //         if (this.changes.length <= 1) {
    //             return this.delete();
    //         }
    //
    //         const changes = this._source.system.changes?.slice() ?? [];
    //         const [removed] = changes.splice(index, 1);
    //
    //         if (removed) {
    //             return this.update({ "system.changes": changes });
    //         }
    //     }
    //     static updateEffectChangeSource(change: ActiveEffectChangeData, value: any) {
    //     const effect = ActiveEffectAFMBE.getEffectTypeFromChange(change);
    //
    //     if (effect) {
    //         const cleaned = effect.cleanValue(value);
    //         effect.updateChangeData(change, cleaned);
    //     }
    // }
}

interface ActiveEffectAFMBE {
    system: ActiveEffectTypeDataModel<this> | ActiveEffectTypeDataModelAFMBE;
}

export { ActiveEffectAFMBE };
