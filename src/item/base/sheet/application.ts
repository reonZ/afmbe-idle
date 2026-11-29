import { ApplicationTabsConfiguration } from "@7h3laughingman/foundry-types/client/applications/_types.mjs";
import FormDataExtended from "@7h3laughingman/foundry-types/client/applications/ux/form-data-extended.mjs";
import {
    DatabaseCreateOperation,
    DatabaseUpdateOperation,
} from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectSource } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActiveEffectAFMBE, ActiveEffectTypeId } from "active-effect";
import { ActorAFMBE } from "actor";
import { documentSheetMixinAFMBE, DocumentSheetPartAFME } from "document-sheet";
import { PositiveIntergerValueField } from "fields";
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

abstract class ItemSheetAFMBE<TParent extends ItemAFMBE = ItemAFMBE> extends documentSheetMixinAFMBE(
    foundry.applications.sheets.ItemSheetV2<ItemAFMBE>,
) {
    #templates?: string[];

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
        context.effects = R.flatMap(this.item.effects.contents, (effect) => {
            return R.pipe(
                effect.changes,
                R.map((change, index): ItemSheetEffect | undefined => {
                    if (!R.isString(change.key)) return;

                    const effectType = ActiveEffectAFMBE.BUILTIN_TYPES_BY_KEY[change.key];
                    if (!effectType) return;

                    const id = effect.id;
                    const schema = new foundry.data.fields.SchemaField(
                        effectType.schema,
                        {},
                        { name: `ActiveEffect.${id}.${index}` },
                    );

                    return {
                        fields: schema.fields,
                        id,
                        index,
                        options: effectType.options?.(this.item, change.value as any) ?? {},
                        rootId: `${id}-${index}`,
                        template: effectType.template,
                        title: effectType.title,
                        value: change.value,
                    };
                }),
                R.filter(R.isTruthy),
            );
        });

        context.effectTypes = configToSelectOptions(CONFIG.AFMBE.EFFECT);
    }

    static prepareHeaderContext(this: ItemSheetAFMBE, context: ItemSheetRenderContext) {
        const level = (this.item.system as { level?: ValueAndMaybeMax }).level;

        if (level && (level.max ?? Infinity) > 1) {
            const fields = this.item.system.schema.fields as unknown as { level: PositiveIntergerValueField };
            context.level = { ...level, field: fields.level.fields.value };
        }
    }

    static #addEffect(this: ItemSheetAFMBE, _event: PointerEvent, target: HTMLElement) {
        const select = target.previousElementSibling;
        if (!(select instanceof HTMLSelectElement)) return;

        const id = select.value as ActiveEffectTypeId;
        ActiveEffectAFMBE.createEffectOfType(id, this.item);
    }

    static #deleteEffect(this: ItemSheetAFMBE, _event: PointerEvent, target: HTMLElement) {
        const { effectId, changeIndex } = target.closest<HTMLElement>("[data-effect-id]")?.dataset ?? {};
        const effect = this.item.effects.get(effectId ?? "");
        effect?.confirmDeleteChange(Number(changeIndex));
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

    async _preFirstRender(context: Record<string, unknown>, options: ItemSheetRenderOptions): Promise<void> {
        await super._preFirstRender(context, options);

        const templates = (this.#templates ??= R.pipe(
            ActiveEffectAFMBE.BUILTIN_TYPES,
            R.map(({ template }) => template),
            R.unique(),
        ));

        await foundry.applications.handlebars.loadTemplates(templates);
    }

    _processFormData(
        event: SubmitEvent | null,
        form: HTMLFormElement,
        formData: FormDataExtended,
    ): Record<string, unknown> {
        const data = super._processFormData(event, form, formData);
        const effectsData = (data.ActiveEffect ?? {}) as Record<string, Record<`${number}`, any>>;
        const effectsEntries = R.entries(effectsData);

        delete data.ActiveEffect;

        if (effectsEntries.length) {
            const effects: ActiveEffectSource[] = foundry.utils.deepClone(this.item._source.effects ?? []);

            let updatedEffects = false;

            for (const [id, indexes] of effectsEntries) {
                const changes = effects.find((effect) => effect._id === id)?.system.changes ?? [];
                if (!changes) continue;

                for (const [index, value] of R.entries(indexes)) {
                    const change = changes.at(Number(index));
                    if (!change) continue;

                    change.value = value;
                    updatedEffects = true;
                }
            }

            if (updatedEffects) {
                data.effects = effects;
            }
        }

        return data;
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
