import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { DataField, SchemaField, SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { ActiveEffectTypeId } from "active-effect/types";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeField, ActiveEffectTypeFieldConfigs } from ".";
import fields = foundry.data.fields;

abstract class ActiveEffectTypeAFMBE<
    TSchema extends Record<string, DataField> = Record<string, DataField>,
    TFieldKey extends string = keyof TSchema & string,
    TSystemKey extends `system.${string}` = `system.${string}`,
    TValue extends SourceFromSchema<TSchema> = SourceFromSchema<TSchema>,
> {
    declare schema: SchemaField<TSchema>;
    #fields?: (DataField & { fieldPath: TFieldKey })[];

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
    abstract get systemKeys(): TSystemKey[];
    abstract get fieldKeys(): TFieldKey[];

    get fields(): (DataField & { fieldPath: TFieldKey })[] {
        if (this.#fields) {
            return this.#fields;
        }

        const fieldKeys = this.fieldKeys;

        this.#fields = R.pipe(
            recursiveSchemaFields(this.schema),
            R.filter((field): field is DataField & { fieldPath: TFieldKey } =>
                R.isIncludedIn(field.fieldPath, fieldKeys),
            ),
            R.sortBy((field) => fieldKeys.indexOf(field.fieldPath)),
        );

        return this.#fields;
    }

    get title(): string {
        return CONFIG.AFMBE.EFFECT[this.id].label;
    }

    abstract createChangeSource(parent: ItemAFMBE): ActiveEffectChangeDataAFMBE<TValue, TSystemKey>;
    abstract defineSchema(): TSchema;

    cleanValue(value: JSONValue): TValue {
        return this.schema.clean(value) as TValue;
    }

    getConfig(key: TFieldKey, data: TValue, parent: ItemAFMBE): ActiveEffectTypeFieldConfigs | undefined {
        return { label: true };
    }

    processApplyChange(
        change: WithRequired<ActiveEffectChangeDataAFMBE<TValue, TSystemKey>, "priority">,
    ): ActiveEffectChangeData {
        return {
            ...change,
            value: R.isNumber(change.value)
                ? change.value
                : R.isObjectType(change.value) && R.isNumber(change.value.value)
                  ? change.value.value
                  : change.value,
        };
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
