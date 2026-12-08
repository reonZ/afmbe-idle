import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { DataModelConstructionContext } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { DataField, ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActorAFMBE, CreatureAFMBE } from "actor";
import { ResolvableValueField, ValueFieldResolverProcessOptions } from "fields";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import {
    ActiveEffectChangeSchema,
    ActiveEffectChangeTemplateField,
    ActiveEffectChangeTemplateFieldConfigs,
    ActiveEffectChangeValueSchema,
} from ".";
import { ActiveEffectAFMBE } from "..";
import fields = foundry.data.fields;

class BaseActiveEffectChange<
    TValueSchema extends ActiveEffectChangeValueSchema = ActiveEffectChangeValueSchema,
    TTargetDocument extends ClientDocument = CreatureAFMBE,
    TTargetValue extends unknown = number,
    TSchema extends ActiveEffectChangeSchema<TValueSchema> = ActiveEffectChangeSchema<TValueSchema>,
> extends foundry.abstract.DataModel<ActiveEffectAFMBE | null, TSchema> {
    static _templateFields: DataField[];

    static type: string = "";
    static changeKeys: string[] = [];
    static changePhases: ActiveEffectChangePhase[] = ["initial"];
    static changeTypes: ActiveEffectChangeType[] = ["add"];
    static fieldKeys: string[] = ["value.value"];

    static defineSchema(): ActiveEffectChangeSchema {
        const keys = this.changeKeys;
        const phases = this.changePhases;
        const types = this.changeTypes;

        return {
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
                label: "EFFECT.FIELDS.changes.element.phase.label",
            }),
            priority: new fields.NumberField({
                label: "EFFECT.FIELDS.changes.element.priority.label",
            }),
            value: new fields.SchemaField(this.defineValueSchema()),
            type: new fields.StringField({
                required: true,
                blank: false,
                initial: types[0],
                choices: R.fromKeys(
                    types, //
                    (type) => `EFFECT.CHANGES.TYPES.${type}`,
                ) as Record<ActiveEffectChangeType, string>,
                label: "EFFECT.FIELDS.changes.element.type.label",
            }),
        };
    }

    static defineValueSchema(): ActiveEffectChangeValueSchema {
        return {
            value: new ResolvableValueField(),
        };
    }

    static isValidTargetDocument(targetDoc: ClientDocument): boolean {
        return targetDoc instanceof ActorAFMBE && targetDoc.isOfType("creature");
    }

    static isValidTargetValue(value: unknown): boolean {
        return R.isNumber(value);
    }

    static get templateFields(): DataField[] {
        if (this.hasOwnProperty("_templateFields")) {
            return this._templateFields;
        }

        const schema = this.schema;
        const fields: DataField[] = R.pipe(
            this.fieldKeys,
            R.map((key) => schema.getField(key)),
            R.filter(R.isTruthy),
        );

        Object.defineProperty(this, "_templateFields", {
            value: fields,
            writable: false,
            enumerable: false,
            configurable: true,
        });

        return this._templateFields;
    }

    get actor(): (TTargetDocument extends ActorAFMBE ? TTargetDocument : ActorAFMBE) | undefined {
        return (this.parent?.actor ?? this.item?.actor ?? undefined) as any;
    }

    get item(): ItemAFMBE | undefined {
        return this.parent?.item ?? undefined;
    }

    get templateFields(): DataField[] {
        return (this.constructor as typeof BaseActiveEffectChange).templateFields;
    }

    applyChange(current: TTargetValue): TTargetValue | undefined {
        if (R.isNumber(current) && Number.isFinite(current)) {
            const value = this.resolveValue();

            if (this.type === "add") {
                return (current + value) as TTargetValue;
            } else if (this.type === "multiply") {
                return (current * value) as TTargetValue;
            }
        }
    }

    getTemplateDataConfigs(name: string): ActiveEffectChangeTemplateFieldConfigs {
        return { label: true };
    }

    getValueProcessOptions(): ValueFieldResolverProcessOptions {
        return { step: 1 };
    }

    resolveValue(): number {
        return game.afmbe.fields.resolver.resolve(this.value.value, {
            processOptions: this.getValueProcessOptions(),
            replacementData: game.afmbe.fields.resolver.createReplacementData({
                actor: this.actor,
                item: this.item,
            }),
        });
    }

    toTemplateData(): ActiveEffectChangeTemplateField[] {
        return R.map(this.templateFields, (field): ActiveEffectChangeTemplateField => {
            return {
                configs: this.getTemplateDataConfigs(field.fieldPath),
                field,
                value: foundry.utils.getProperty(this, field.fieldPath),
            };
        });
    }

    validateSource(source: this["_source"]) {}

    protected _initializeSource(
        data: object,
        options?: DataModelConstructionContext<ActiveEffectAFMBE>,
    ): this["_source"] {
        const source = super._initializeSource(data, options);
        this.validateSource(source);
        return source;
    }
}

interface BaseActiveEffectChange extends ModelPropsFromSchema<ActiveEffectChangeSchema> {}

export { BaseActiveEffectChange };
