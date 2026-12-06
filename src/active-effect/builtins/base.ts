import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { AnyField, DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ActorAFMBE, CreatureAFMBE } from "actor";
import { ValueFieldResolverProcessOptions } from "fields";
import * as R from "remeda";
import {
    ActiveEffectChangeModelProps,
    ActiveEffectChangeSource,
    EffectChangeTemplateField,
    EffectChangeTemplateFieldConfigs,
} from ".";
import { ActiveEffectAFMBE } from "..";
import fields = foundry.data.fields;

abstract class BaseEffectChange<
    TDocument extends ClientDocument = ClientDocument,
    TChangeKey extends string = string,
    TSchemaExtension extends DataSchema = DataSchema,
    TTargetValue extends unknown = number,
    TTargetDocument extends ClientDocument = CreatureAFMBE,
    TSchema extends EffectChangeSchema & TSchemaExtension = EffectChangeSchema & TSchemaExtension,
    TSourceData extends ActiveEffectChangeSource<TSchemaExtension> = ActiveEffectChangeSource<TSchemaExtension>,
> extends foundry.abstract.DataModel<ActiveEffectAFMBE, TSchema> {
    static #templateFields: Record<string, DataField[]> = {};

    static defineSchema(): EffectChangeSchema {
        const keys = this.changeKeys;
        const phases = this.changePhases;
        const types = this.changeTypes;

        return {
            ...this.defineExtensionSchema(),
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
            value: new fields.StringField({
                required: true,
                nullable: false,
                blank: true,
                trim: true,
                initial: "0",
                label: "EFFECT.FIELDS.changes.element.value.label",
            }) as unknown as AnyField,
            type: new fields.StringField({
                required: true,
                blank: false,
                initial: types[0],
                choices: types,
                label: "EFFECT.FIELDS.changes.element.type.label",
            }),
        };
    }

    static type: string = "";

    static changeKeys: string[] = [];

    static changePhases: ActiveEffectChangePhase[] = ["initial"];

    static changeTypes: ActiveEffectChangeType[] = ["add"];

    static fieldKeys: string[] = ["value"];

    static defineExtensionSchema(): DataSchema {
        return {};
    }

    static get templateFields(): DataField[] {
        const schema = this.schema;
        return (BaseEffectChange.#templateFields[this.type] ??= R.pipe(
            this.fieldKeys,
            R.map((key) => schema.getField(key)),
            R.filter(R.isTruthy),
        ));
    }

    static isValidKey(key: Maybe<string>): boolean {
        return R.isIncludedIn(key ?? "", this.changeKeys);
    }

    static isValidTarget(targetDoc: ClientDocument): boolean {
        return targetDoc instanceof ActorAFMBE && targetDoc.isOfType("creature");
    }

    static isValidTargetValue(value: unknown): boolean {
        return R.isNumber(value) && Number.isFinite(value);
    }

    abstract getApplyUpdate(current: TTargetValue): Maybe<TTargetValue extends Array<infer V> ? V : TTargetValue>;

    getTemplateFieldConfig(name: string): EffectChangeTemplateFieldConfigs {
        return { label: true };
    }

    getValueProcessOptions(): ValueFieldResolverProcessOptions {
        return {};
    }

    resolveValue(): number {
        return game.afmbe.fields.resolver.resolve(this.value, {
            processOptions: this.getValueProcessOptions(),
            replacementData: game.afmbe.fields.resolver.createReplacementData({
                actor: this.parent?.actor,
                item: this.parent?.item,
                origin: this.parent?.system.origin,
            }),
        });
    }

    toTemplateData(): EffectChangeTemplateField[] {
        return R.map(
            (this.constructor as typeof BaseEffectChange).templateFields,
            (field): EffectChangeTemplateField => {
                return {
                    configs: this.getTemplateFieldConfig(field.fieldPath),
                    field,
                    value: this.value,
                };
            },
        );
    }
}

interface BaseEffectChange extends ActiveEffectChangeModelProps<{}> {}

export { BaseEffectChange };
