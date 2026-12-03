import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { AnyField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActorAFMBE } from "actor";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import {
    ActiveEffectChangeDataAFMBE,
    EffectCachedField,
    EffectChangeValueOptions,
    EffectTemplateField,
    EffectTemplateFieldConfigs,
    ValueFieldResolver,
    type ActiveEffectAFMBE,
    type ActiveEffectTypeSchemaAFMBE,
    type EffectChangeSchemaAFMBE,
} from ".";
import fields = foundry.data.fields;

abstract class ActiveEffectTypeDataModelAFMBE<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
    TExtensionSchema extends DataSchema = DataSchema,
    TSystemKey extends string = string,
    TPhase extends ActiveEffectChangePhase = ActiveEffectChangePhase,
> extends foundry.data.ActiveEffectTypeDataModel<
    TParent,
    ActiveEffectTypeSchemaAFMBE<EffectChangeSchemaAFMBE & TExtensionSchema>
> {
    static #fields: Record<string, EffectCachedField[]> = {};
    static #resolver = new ValueFieldResolver();

    static defineSchema(): ActiveEffectTypeSchemaAFMBE {
        const keys = this.systemKeys;
        const phases = this.allowedPhases;
        const types = this.allowedTypes;

        const change: EffectChangeSchemaAFMBE = {
            ...this.defineChangeSchemaExtension(),
            key: new fields.StringField({
                required: true,
                nullable: false,
                initial: keys[0],
                choices: keys,
            }),
            phase: new fields.StringField({
                required: true,
                blank: false,
                initial: phases[0],
                choices: phases,
            }),
            priority: new fields.NumberField({
                required: false,
                nullable: true,
                initial: undefined,
            }),
            value: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: "1",
                label: "EFFECT.FIELDS.changes.element.value.label",
            }) as unknown as AnyField,
            type: new fields.StringField({
                required: true,
                blank: false,
                initial: types[0],
                choices: types,
            }),
        };

        return {
            changes: new fields.ArrayField(new fields.SchemaField(change)),
        };
    }

    static defineChangeSchemaExtension(): DataSchema {
        return {};
    }

    static get systemKeys(): string[] {
        return [];
    }

    static get allowedPhases(): ActiveEffectChangePhase[] {
        return [];
    }

    static get allowedTypes(): ActiveEffectChangeType[] {
        return ["add"];
    }

    static isValidChange(change: ActiveEffectChangeData): boolean {
        return (
            R.isIncludedIn(change.key, this.systemKeys) &&
            R.isIncludedIn(change.phase, this.allowedPhases) &&
            R.isIncludedIn(change.type, this.allowedTypes)
        );
    }

    abstract get fieldKeys(): string[];

    get actor(): ActorAFMBE | null {
        return this.parent.actor as ActorAFMBE | null;
    }

    get item(): ItemAFMBE | null {
        return this.parent.item;
    }

    get fields(): EffectCachedField[] {
        const type = this.parent.type;
        if (ActiveEffectTypeDataModelAFMBE.#fields[type]) {
            return ActiveEffectTypeDataModelAFMBE.#fields[type];
        }

        const schema = this.schema.fields.changes.element;
        const spliceIndex = schema.fieldPath.length + 1;

        const fields = R.pipe(
            this.fieldKeys,
            R.map((key): EffectCachedField | undefined => {
                const field = schema.getField(key);
                return field && { field, name: field.fieldPath.slice(spliceIndex) };
            }),
            R.filter(R.isTruthy),
        );

        return (ActiveEffectTypeDataModelAFMBE.#fields[type] = fields);
    }

    get replacementData(): Record<string, any> {
        const item = this.item;
        return {
            actor: this.actor ?? item?.actor,
            item,
            origin: item?.isOfType("effect") ? item.system.origin : undefined,
        };
    }

    abstract computeKey(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): TSystemKey;
    abstract computePhase(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): TPhase;

    applyChange(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): Record<string, unknown> {
        const actor = this.actor;
        if (!actor) return {};

        const changes: Record<string, any> = {};
        const key = this.computeKey(change);
        const current = foundry.utils.getProperty(actor, key);

        switch (change.type) {
            case "add":
                this.applyAdd(key, current, change, changes);
                break;
            case "multiply":
                this.applyMultiply(key, current, change, changes);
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
        if (R.isNumber(current) && Number.isFinite(current)) {
            changes[key] = current + this.resolveValue(change);
        }
    }

    applyMultiply(
        key: TSystemKey,
        current: unknown,
        change: ActiveEffectChangeDataAFMBE<TExtensionSchema>,
        changes: Record<string, any>,
    ) {
        if (R.isNumber(current) && Number.isFinite(current)) {
            changes[key] = current * this.resolveValue(change);
        }
    }

    canApplyChange(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): boolean {
        return (
            !!this.actor?.system.isValidEffect(this.parent) &&
            R.isIncludedIn(change.type, (this.constructor as typeof ActiveEffectTypeDataModelAFMBE).allowedTypes)
        );
    }

    getValueOptions(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): EffectChangeValueOptions {
        return { step: 1 };
    }

    resolveValue(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): number {
        return ActiveEffectTypeDataModelAFMBE.#resolver.resolve(change.value, {
            processOptions: this.getValueOptions(change),
            replacementData: this.replacementData,
        });
    }

    getTemplateFieldConfig(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): EffectTemplateFieldConfigs {
        return { label: true };
    }

    toTemplateData(change: ActiveEffectChangeDataAFMBE<TExtensionSchema>): EffectTemplateField[] {
        return R.map(this.fields, ({ field, name }): EffectTemplateField => {
            const configs = this.getTemplateFieldConfig(change);
            configs.name = name;

            return {
                configs,
                field,
                value: foundry.utils.getProperty(change, name),
            };
        });
    }
}

interface ActiveEffectTypeDataModelAFMBE<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
    TExtensionSchema extends DataSchema = DataSchema,
    TSystemKey extends string = string,
    TPhase extends ActiveEffectChangePhase = ActiveEffectChangePhase,
> {
    // get schema(): DataModelSchemaField<ActiveEffectTypeSchemaAFMBE<EffectChangeSchemaAFMBE & TExtensionSchema>>;
}

export { ActiveEffectTypeDataModelAFMBE };
