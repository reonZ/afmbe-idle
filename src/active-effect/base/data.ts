import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import {
    ActiveEffectChangeDataAFMBE,
    ValueFieldResolver,
    type ActiveEffectAFMBE,
    type ActiveEffectTypeSchemaAFMBE,
    type EffectChangeSchemaAFMBE,
} from ".";
import fields = foundry.data.fields;
import { ActorAFMBE } from "actor";
import * as R from "remeda";
import { ItemAFMBE } from "item";

abstract class ActiveEffectTypeDataModelAFMBE<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
    TExtensionSchema extends DataSchema = DataSchema,
> extends foundry.data.ActiveEffectTypeDataModel<
    TParent,
    ActiveEffectTypeSchemaAFMBE<EffectChangeSchemaAFMBE & TExtensionSchema>
> {
    static #resolver = new ValueFieldResolver();

    static defineSchema(): ActiveEffectTypeSchemaAFMBE {
        const schema = super.defineSchema() as ActiveEffectTypeSchemaAFMBE;
        schema.changes.element.extendFields({
            ...this.defineChangeSchemaExtension(),
            _id: new fields.DocumentIdField({
                initial: () => foundry.utils.randomID(),
            }),
            value: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: "1",
                label: "EFFECT.FIELDS.changes.element.value.label",
            }),
        });
        return schema;
    }

    static defineChangeSchemaExtension(): DataSchema {
        return {};
    }

    abstract get keys(): string[];

    get actor(): ActorAFMBE | null {
        return this.parent.actor as ActorAFMBE | null;
    }

    get item(): ItemAFMBE | null {
        return this.parent.item;
    }

    applyChange(change: ActiveEffectChangeDataAFMBE): Record<string, unknown> {
        const replacementData = this.getReplacementData();
        const { actor } = replacementData;
        if (!actor) return {};

        const changes: Record<string, any> = {};
        const key = this.computeKeyFromChange(change);
        const value = ActiveEffectTypeDataModelAFMBE.#resolver.resolve(change.value, replacementData);
        const current = foundry.utils.getProperty(actor, key);

        switch (change.type) {
            case "add":
                this.applyAdd(key, current, value, changes);
                break;
        }

        foundry.utils.mergeObject(actor, changes);

        return changes;
    }

    applyAdd(key: string, current: unknown, value: number, changes: Record<string, any>) {
        if (R.isNumber(current) || R.isNullish(current)) {
            changes[key] = (current ?? 0) + value;
        }
    }

    canApplyChange(change: ActiveEffectChangeDataAFMBE): boolean {
        return !!this.actor?.system.isValidEffect(this.parent) && R.isIncludedIn(change.key, this.keys);
    }

    computeKeyFromChange(change: ActiveEffectChangeDataAFMBE): string {
        return change.key;
    }

    getReplacementData(): Record<string, any> {
        const item = this.item;
        return {
            actor: this.actor ?? item?.actor,
            item,
            origin: item?.isOfType("effect") ? item.system.origin : undefined,
        };
    }
}

interface ActiveEffectTypeDataModelAFMBE {}

export { ActiveEffectTypeDataModelAFMBE };
