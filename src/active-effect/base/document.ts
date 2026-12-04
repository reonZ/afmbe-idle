import { ActiveEffectTypeDataModel } from "@7h3laughingman/foundry-types/client/data/_module.mjs";
import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import TypeDataModel from "@7h3laughingman/foundry-types/common/abstract/type-data.mjs";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import { localize } from "utils";
import {
    type ActiveEffectChangeDataAFMBE,
    ActiveEffectSourceAFMBE,
    ActiveEffectTypeDataModelAFMBE,
    BuiltinActiveEffectAFMBE,
    BuiltinActiveEffectData,
    EffectInstances,
    EffectType,
} from ".";
import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";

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

    static createBuiltinEffect(parent: ItemAFMBE, type: string): Promise<ItemAFMBE[]> | undefined {
        const model = CONFIG.ActiveEffect.dataModels[type];
        if (!modelIsBuiltinSystem(model)) return;

        const source: PreCreate<ActiveEffectSource> = {
            name: parent.name,
            system: { changes: [{}] },
            type,
        };

        return parent.createEmbeddedDocuments("ActiveEffect", [source]);
    }

    hasBuiltinSystem(): this is BuiltinActiveEffectAFMBE<TParent> {
        return this.system instanceof ActiveEffectTypeDataModelAFMBE;
    }

    isOfType<T extends EffectType>(type: T): this is EffectInstances<this["parent"]>[T] & BuiltinActiveEffectData {
        return this.type === type;
    }

    shouldApplyChange(
        change: ActiveEffectChangeDataAFMBE,
        options?: { phase: string; replacementData: Record<string, any> },
    ): boolean {
        return change.phase === options?.phase && (!this.hasBuiltinSystem() || this.system.canApplyChange(change));
    }

    /**
     * @see {@link ActiveEffectAFMBE#deleteChange}
     */
    async confirmDeleteChange(index: number, deleteEffect?: boolean): Promise<this | undefined> {
        const type = localize(CONFIG.ActiveEffect.typeLabels[this.type]);
        const result = await foundry.applications.api.DialogV2.confirm({
            content: localize("afmbe.effect.confirmDelete.content"),
            window: {
                title: localize("afmbe.effect.confirmDelete.title", { type }),
            },
        });

        if (result) {
            return this.deleteChange(index, deleteEffect);
        }
    }

    /**
     * @param index of the change
     * @param deleteEffect should the effect be deleted if no more change exist in it
     */
    async deleteChange(index: number, deleteEffect: boolean = true): Promise<this | undefined> {
        if (deleteEffect && this.changes.length <= 1) {
            return this.delete();
        }

        const changes = this._source.system.changes?.slice() ?? [];
        if (changes.splice(index, 1).length) {
            return this.update({ "system.changes": changes });
        }
    }

    updateChangeSource(change: ActiveEffectChangeData, data: DeepPartial<ActiveEffectChangeData>) {
        foundry.utils.mergeObject(change, data, { inplace: true });

        if (this.hasBuiltinSystem()) {
            this.system.updateChangeSource(change as ActiveEffectChangeDataAFMBE);
        }
    }
}

interface ActiveEffectAFMBE {
    _source: ActiveEffectSource | ActiveEffectSourceAFMBE;
    get changes(): ActiveEffectChangeData[] | ActiveEffectChangeDataAFMBE[];
    system: ActiveEffectTypeDataModel<this> | ActiveEffectTypeDataModelAFMBE<this>;
    type: EffectType | (string & {});
}

function modelIsBuiltinSystem(
    model: typeof TypeDataModel<ActiveEffect, DataSchema>,
): model is typeof ActiveEffectTypeDataModelAFMBE {
    return model?.prototype instanceof ActiveEffectTypeDataModelAFMBE;
}

export { ActiveEffectAFMBE };
