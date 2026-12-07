import { ApplicationTabsConfiguration } from "@7h3laughingman/foundry-types/client/applications/_types.mjs";
import FormDataExtended from "@7h3laughingman/foundry-types/client/applications/ux/form-data-extended.mjs";
import {
    DatabaseCreateOperation,
    DatabaseUpdateOperation,
} from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActiveEffectAFMBE } from "active-effect";
import { ActorAFMBE } from "actor";
import { documentSheetMixinAFMBE, DocumentSheetPartAFME } from "document-sheet";
import { PositiveIntegerField, PositiveIntergerValueField } from "fields";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { configToSelectOptions, enrichHTML, localize } from "utils";
import {
    ItemSheetConfiguration,
    ItemSheetEffect,
    ItemSheetPart,
    ItemSheetRenderContext,
    ItemSheetRenderOptions,
} from ".";

class ItemSheetAFMBE<TParent extends ItemAFMBE = ItemAFMBE> extends documentSheetMixinAFMBE(
    foundry.applications.sheets.ItemSheetV2<ItemAFMBE>,
) {
    static DEFAULT_OPTIONS: DeepPartial<ItemSheetConfiguration> = {
        canCreate: false,
        classes: ["item"],
        position: { height: 520, width: 700 },
        actions: {
            "add-effect": this.#addEffect,
            "delete-effect": this.#deleteEffect,
        },
    };

    static PARTS: DocumentSheetPartAFME<ItemSheetPart, ItemSheetRenderContext> = {
        header: {
            template: "systems/afmbe-idle/templates/item/sheet-header.hbs",
            prepareContext: this.prepareHeaderContext,
        },
        description: {
            template: "systems/afmbe-idle/templates/item/sheet-description.hbs",
            prepareContext: this.prepareDescriptionContext,
        },
        effects: {
            template: "systems/afmbe-idle/templates/item/sheet-effects.hbs",
            prepareContext: this.prepareEffectsContext,
            scrollable: [""],
        },
        tabs: {
            template: "templates/generic/tab-navigation.hbs",
        },
    };

    static TABS: Record<string, ApplicationTabsConfiguration> = {
        sheet: {
            initial: "description",
            labelPrefix: "afmbe.item.navigation",
            tabs: [
                { id: "description", icon: "fa-solid fa-file-lines", tooltip: "afmbe.item.navigation.description" },
                { id: "effects", icon: "fa-solid fa-person-rays" },
            ],
        },
    };

    static async prepareDescriptionContext(this: ItemSheetAFMBE, context: ItemSheetRenderContext) {
        context.description = {
            enriched: await enrichHTML(this.item.system.description),
            value: this.item.system.description,
        };
    }

    static async prepareEffectsContext(this: ItemSheetAFMBE, context: ItemSheetRenderContext) {
        const effects: ItemSheetEffect[] = R.pipe(
            this.item.mainEffect?.changes ?? [],
            R.map((change, index): ItemSheetEffect | undefined => {
                try {
                    const model = ActiveEffectAFMBE.getBuiltinChangeModelByKey(change.key, { strict: true });
                    const instance = new model(change, { strict: true });

                    return {
                        entries: instance.toTemplateData(),
                        index,
                        rootName: `ActiveEffect.${index}`,
                        title: CONFIG.AFMBE.EFFECT[model.type].label,
                    };
                } catch (error: any) {
                    console.error(error);
                }
            }),
            R.filter(R.isTruthy),
        );

        context.effects = R.reverse(effects);
        context.effectTypes = configToSelectOptions(CONFIG.AFMBE.EFFECT);
    }

    static prepareHeaderContext(
        this: ItemSheetAFMBE,
        context: ItemSheetRenderContext & { level?: { field: PositiveIntegerField; max?: number; value: number } },
    ) {
        const level = (this.item.system as { level?: ValueAndMaybeMax }).level;

        if (level && (level.max ?? Infinity) > 1) {
            const fields = this.item.system.schema.fields as unknown as { level: PositiveIntergerValueField };
            context.level = { ...level, field: fields.level.fields.value };
        }
    }

    static #addEffect(this: ItemSheetAFMBE, _event: PointerEvent, target: HTMLElement) {
        const select = target.parentElement?.querySelector("select");
        if (!select) return;

        const effect = this.item.mainEffect;

        if (effect) {
            effect.addBuiltinChangeOfType(select.value, { strict: true });
        } else {
            ActiveEffectAFMBE.createEffectWithBuiltinChangeOfType(this.item, select.value, {
                mainEffect: true,
                strict: true,
            });
        }
    }

    static #deleteEffect(this: ItemSheetAFMBE, _event: PointerEvent, target: HTMLElement) {
        const data = target.closest<HTMLElement>("[data-index]")?.dataset;
        const index = Number(data?.index);

        this.item.mainEffect?.removeChangeAtIndex(index, { confirmDialog: true, deleteEffect: true });
    }

    async _onDropDocument<TDocument extends foundry.abstract.Document>(
        event: DragEvent,
        document: TDocument,
    ): Promise<TDocument | null> {
        if (document instanceof ItemAFMBE) {
            return (await this._onDropItem(event, document)) ?? null;
        }
        return super._onDropDocument(event, document);
    }

    async _onDropItem<T extends ItemAFMBE<null>>(_event: DragEvent, item: T): Promise<T | undefined> {
        if (!this.item.isOwner) return;

        if (!this.item.system.isValidSubItem(item)) {
            ui.notifications.error("afmbe.item.allowedSubItems.error", {
                format: { type: localize("TYPES.Item", item.type) },
            });
            return;
        }

        if (this.item.id === item.parentItem?.id) {
            // const result = await this._onSortItem(event, item);
            // return result?.length ? item : null;
            return;
        }

        const keepId = !this.item.subItems.has(item.id);
        const data = item.inCompendium
            ? game.items.fromCompendium(item, { clearFolder: true, keepId })
            : item.toObject();

        const [result] = await this.item.createEmbeddedDocuments("Item", [data], { keepId });
        return result as T | undefined;
    }

    async _prepareContext(options: ItemSheetRenderOptions): Promise<ItemSheetRenderContext> {
        const context = (await super._prepareContext(options)) as ItemSheetRenderContext;
        context.actor = this.item.actor;
        context.isOwned = !!this.item.actor;
        context.item = this.item;
        return context;
    }

    _processFormData(
        event: SubmitEvent | null,
        form: HTMLFormElement,
        formData: FormDataExtended,
    ): Record<string, unknown> {
        const itemData = super._processFormData(event, form, formData);
        const effectsData = (itemData.ActiveEffect ?? {}) as Record<`${number}`, Record<string, any>>;
        const effectsEntries = R.entries(effectsData);

        delete itemData.ActiveEffect;

        effects: if (effectsEntries.length) {
            const item = this.item;
            const mainEffect = item.mainEffect;
            if (!mainEffect) break effects;

            const effects: ActiveEffectSource[] = foundry.utils.deepClone(item._source.effects ?? []);
            const changes = effects.find((x) => x._id === mainEffect.id)?.system.changes;
            if (!changes?.length) break effects;

            for (const [_index, updates] of effectsEntries) {
                const index = Number(_index);
                const change = changes.at(index);

                //                 if (change) {
                //                     const data = foundry.utils.mergeObject(change, updates, { inplace: false });
                //                     const source = ActiveEffectAFMBE.createBuiltinChangeSourceFromData(data);
                //
                //                     console.log({
                //                         index,
                //                         change,
                //                         data,
                //                         source,
                //                     });
                //
                //                     if (source) {
                //                         changes[index] = source;
                //                     }
                //                 }
            }

            itemData.effects = effects;
        }

        return itemData;
    }

    async _processSubmitData(
        _event: SubmitEvent,
        _form: HTMLFormElement,
        submitData: Record<string, unknown>,
        options?:
            Partial<DatabaseCreateOperation<ActorAFMBE | null>> | Partial<DatabaseUpdateOperation<ActorAFMBE | null>>,
    ): Promise<any> {
        const updated = await this.document.update(
            submitData,
            options as DatabaseUpdateOperation<ActorAFMBE | ItemAFMBE | null>,
        );
        return updated ? { updated } : {};
    }
}

interface ItemSheetAFMBE<TParent extends ItemAFMBE> {
    get actor(): TParent["actor"];
    get item(): TParent;
}

export { ItemSheetAFMBE };
