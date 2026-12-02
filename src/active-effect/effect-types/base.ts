import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import {
    DataField,
    ModelPropsFromSchema,
    SourceFromSchema,
} from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectTypeId } from "active-effect/types";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectTypeField, ActiveEffectTypeFieldConfigs } from ".";

abstract class ActiveEffectTypeAFMBE<
    TValue extends Record<string, any> = Record<string, any>,
    TFieldKey extends string = keyof TValue & string,
    TField extends [TFieldKey, DataField] = [TFieldKey, DataField],
> {
    abstract get fields(): TField[];
    abstract get id(): string;
    abstract get keys(): string[];

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id as ActiveEffectTypeId].label ?? this.id;
    }

    abstract createActiveEffect(parent: ItemAFMBE): Promise<ItemAFMBE[]>;
    abstract validateSource(parent: ItemAFMBE, data: DeepPartial<TValue>): void;

    getConfigs(parent: ItemAFMBE, key: TField[0], data: TValue): ActiveEffectTypeFieldConfigs | undefined {
        return { label: true };
    }

    getValue(parent: ItemAFMBE, key: TField[0], data: TValue): JSONValue {
        return data[key];
    }

    updateSource(parent: ItemAFMBE, change: ActiveEffectChangeData, value: DeepPartial<TValue>) {
        this.validateSource(parent, value);
        change.value = value;
    }
}

import SchemaField = foundry.data.fields.SchemaField;

abstract class _ActiveEffectTypeAFMBE<
    TSchema extends Record<string, DataField> = Record<string, DataField>,
    TValue extends ModelPropsFromSchema<TSchema> = ModelPropsFromSchema<TSchema>,
    TKey extends SchemaToKeys<TSchema> = SchemaToKeys<TSchema>,
> {
    #fields?: (DataField & { fieldPath: TKey })[];

    declare schema: SchemaField<TSchema>;

    constructor() {
        const _schema = (this.constructor as typeof _ActiveEffectTypeAFMBE).defineSchema();
        const schema = new SchemaField(_schema);

        Object.defineProperty(this, "schema", {
            value: schema,
            writable: false,
            enumerable: false,
        });
    }

    static defineSchema(): Record<string, DataField> {
        throw new Error("Method not implemented.");
    }

    static get id(): ActiveEffectTypeId {
        throw new Error("Method not implemented.");
    }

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

    get id(): ActiveEffectTypeId {
        return (this.constructor as typeof _ActiveEffectTypeAFMBE).id;
    }

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id].label;
    }

    getConfig(key: TKey, data: TValue, parent: ItemAFMBE): ActiveEffectTypeFieldConfigs | undefined {
        return { label: true };
    }

    getFields(data: TValue, parent: ItemAFMBE) {
        return R.map(this.fields, (field): ActiveEffectTypeField => {
            const key = field.fieldPath;
            return {
                configs: this.getConfig(key, data, parent),
                field,
                value: foundry.utils.getProperty(data, key),
            };
        });
    }

    cleanValue(value: DeepPartial<TValue>): SourceFromSchema<TSchema> {
        return this.schema.clean(value);
    }
}

function recursiveSchemaFields(schema: SchemaField<Record<string, DataField>>): DataField[] {
    return R.pipe(
        schema.fields,
        R.values(),
        R.flatMap((field) => {
            return field instanceof SchemaField ? recursiveSchemaFields(field) : field;
        }),
    );
}

type SchemaToKeys<T extends DataSchema> = T extends DataSchema
    ? {
          [k in keyof T & string]: T[k] extends SchemaField ? `${k}.${SchemaToKeys<T[k]["fields"]>}` : k;
      }[keyof T & string]
    : never;

export { ActiveEffectTypeAFMBE };
