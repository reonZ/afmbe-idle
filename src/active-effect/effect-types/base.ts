import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataField, SchemaField, SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectTypeId } from "active-effect/types";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeField, ActiveEffectTypeFieldConfigs } from ".";
import fields = foundry.data.fields;

abstract class ActiveEffectTypeAFMBE<
    TSchema extends Record<string, DataField> = Record<string, DataField>,
    TKey extends string = keyof TSchema & string,
    TValue extends SourceFromSchema<TSchema> = SourceFromSchema<TSchema>,
> {
    declare schema: SchemaField<TSchema>;
    #fields?: (DataField & { fieldPath: TKey })[];

    constructor() {
        const _schema = this.defineSchema();
        const schema = new fields.SchemaField(_schema);

        Object.defineProperty(this, "schema", {
            value: schema,
            writable: false,
            enumerable: false,
        });
    }

    abstract get id(): ActiveEffectTypeId;
    abstract get keys(): string[];
    abstract get fieldsOrder(): TKey[];

    get fields(): (DataField & { fieldPath: TKey })[] {
        if (this.#fields) {
            return this.#fields;
        }

        const fieldsOrder = this.fieldsOrder;

        this.#fields = R.pipe(
            recursiveSchemaFields(this.schema),
            R.filter((field): field is DataField & { fieldPath: TKey } => R.isIncludedIn(field.fieldPath, fieldsOrder)),
            R.sortBy((field) => fieldsOrder.indexOf(field.fieldPath)),
        );

        return this.#fields;
    }

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id].label;
    }

    abstract createChangeSource(parent: ItemAFMBE): ActiveEffectChangeDataAFMBE<TValue>;
    abstract defineSchema(): TSchema;

    getConfig(key: TKey, data: TValue, parent: ItemAFMBE): ActiveEffectTypeFieldConfigs | undefined {
        return { label: true };
    }

    toTemplateData(parent: ItemAFMBE, value: JSONValue): ActiveEffectTypeField[] {
        const cleaned = this.cleanValue(value);

        return R.map(this.fields, (field): ActiveEffectTypeField => {
            const key = field.fieldPath;
            return {
                configs: this.getConfig(key, cleaned, parent),
                field,
                value: foundry.utils.getProperty(cleaned, key),
            };
        });
    }

    cleanValue(value: JSONValue): TValue {
        return this.schema.clean(value) as TValue;
    }

    updateChangeData(change: ActiveEffectChangeData, value: TValue) {
        change.value = value;
    }
}

function recursiveSchemaFields(schema: SchemaField<Record<string, DataField>>): DataField[] {
    return R.pipe(
        schema.fields,
        R.values(),
        R.flatMap((field) => {
            return field instanceof fields.SchemaField ? recursiveSchemaFields(field) : field;
        }),
    );
}

export { ActiveEffectTypeAFMBE };
