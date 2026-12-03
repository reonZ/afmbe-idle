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
import { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";

abstract class ActiveEffectTypeDataModelAFMBE<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
    TExtensionSchema extends DataSchema = DataSchema,
    TSystemKey extends string = string,
> extends foundry.data.ActiveEffectTypeDataModel<
    TParent,
    ActiveEffectTypeSchemaAFMBE<EffectChangeSchemaAFMBE & TExtensionSchema>
> {
    static #resolver = new ValueFieldResolver();

    static defineSchema(): ActiveEffectTypeSchemaAFMBE {
        const keys = this.defineKeys();
        const schema = super.defineSchema() as ActiveEffectTypeSchemaAFMBE;

        schema.changes.element.extendFields({
            ...this.defineChangeSchemaExtension(),
            _id: new fields.DocumentIdField({
                initial: () => foundry.utils.randomID(),
            }),
            key: new fields.StringField({
                required: true,
                initial: keys[0],
                choices: keys,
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

    static defineKeys(): string[] {
        return [];
    }

    get actor(): ActorAFMBE | null {
        return this.parent.actor as ActorAFMBE | null;
    }

    get item(): ItemAFMBE | null {
        return this.parent.item;
    }

    get types(): ActiveEffectChangeType[] {
        return ["add"];
    }

    abstract computeKeyFromChange(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): TSystemKey;

    applyChange(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): Record<string, unknown> {
        const actor = this.actor;
        if (!actor) return {};

        const changes: Record<string, any> = {};
        const key = this.computeKeyFromChange(change);
        const current = foundry.utils.getProperty(actor, key);

        switch (change.type) {
            case "add":
                this.applyAdd(key, current, change, changes);
                break;
        }

        foundry.utils.mergeObject(actor, changes);

        return changes;
    }

    applyAdd(
        key: TSystemKey,
        current: unknown,
        change: ActiveEffectChangeDataAFMBE<TExtensionSchema>,
        changes: Record<string, any>,
    ) {
        if (R.isNumber(current)) {
            changes[key] = (current ?? 0) + this.resolveValueFromChange(change);
        }
    }

    canApplyChange(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): boolean {
        return !!this.actor?.system.isValidEffect(this.parent) && R.isIncludedIn(change.type, this.types);
    }

    getReplacementData(): Record<string, any> {
        const item = this.item;
        return {
            actor: this.actor ?? item?.actor,
            item,
            origin: item?.isOfType("effect") ? item.system.origin : undefined,
        };
    }

    resolveValueFromChange(
        change: ActiveEffectChangeDataAFMBE<TExtensionSchema>,
        replacementData: Record<string, any> = this.getReplacementData(),
    ): number {
        return ActiveEffectTypeDataModelAFMBE.#resolver.resolve(change.value, replacementData);
    }
}

export { ActiveEffectTypeDataModelAFMBE };
