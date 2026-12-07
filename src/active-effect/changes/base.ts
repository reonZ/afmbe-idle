import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { DataField, ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import * as R from "remeda";
import { ActiveEffectChangeSchema, ActiveEffectChangeTemplateField, ActiveEffectChangeTemplateFieldConfigs } from ".";
import { ActiveEffectAFMBE } from "..";
import fields = foundry.data.fields;

class BaseActiveEffectChange<
    TValueExtensionSchema extends DataSchema = DataSchema,
    TSchema extends ActiveEffectChangeSchema<TValueExtensionSchema> = ActiveEffectChangeSchema<TValueExtensionSchema>,
> extends foundry.abstract.DataModel<ActiveEffectAFMBE, TSchema> {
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
            value: new fields.SchemaField({
                ...this.defineValueExtensionSchema(),
                value: new fields.StringField({
                    required: true,
                    nullable: false,
                    blank: true,
                    trim: true,
                    initial: "0",
                    label: "EFFECT.FIELDS.changes.element.value.label",
                }),
            }),
            type: new fields.StringField({
                required: true,
                blank: false,
                initial: types[0],
                choices: types,
                label: "EFFECT.FIELDS.changes.element.type.label",
            }),
        };
    }

    static defineValueExtensionSchema(): DataSchema {
        return {};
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

    get data() {
        return this.value;
    }

    get templateFields(): DataField[] {
        return (this.constructor as typeof BaseActiveEffectChange).templateFields;
    }

    getTemplateFieldConfig(name: string): ActiveEffectChangeTemplateFieldConfigs {
        return { label: true };
    }

    toTemplateData(): ActiveEffectChangeTemplateField[] {
        return R.map(this.templateFields, (field): ActiveEffectChangeTemplateField => {
            return {
                configs: this.getTemplateFieldConfig(field.fieldPath),
                field,
                value: foundry.utils.getProperty(this, field.fieldPath),
            };
        });
    }
}

interface BaseActiveEffectChange extends ModelPropsFromSchema<ActiveEffectChangeSchema> {}

export { BaseActiveEffectChange };
