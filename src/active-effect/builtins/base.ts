import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ModelPropsFromSchema, SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ValueFieldResolverProcessOptions } from "fields";
import { ActiveEffectAFMBE, BaseEffectConstructionContext, EffectChangeSource } from "..";
import fields = foundry.data.fields;

abstract class BaseEffectChange<
    TDocument extends ClientDocument = ClientDocument,
    TChangeKey extends string = string,
    TSchemaExtension extends DataSchema = DataSchema,
    TSchema extends EffectChangeSchema & TSchemaExtension = EffectChangeSchema & TSchemaExtension,
    TSourceData extends EffectChangeSource<TSchemaExtension> = EffectChangeSource<TSchemaExtension>,
> extends foundry.abstract.DataModel<ActiveEffectAFMBE, TSchema> {
    declare readonly target: TDocument | undefined;

    constructor(data?: TSourceData, options: BaseEffectConstructionContext<TDocument> = {}) {
        super(data as DeepPartial<SourceFromSchema<DataSchema>>, options);

        this.target = options.target;

        if (this.target && !(this.constructor as typeof BaseEffectChange).isValidTarget(this.target)) {
            throw new Error(`target is invalid for ${this.constructor.name}`);
        }
    }

    static defineSchema(): EffectChangeSchema {
        const keys = this.changeKeys;
        const phases = this.changePhases;
        const types = this.changeTypes;

        return {
            ...this.defineSchemaExtension(),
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
            value: new fields.AnyField(),
            type: new fields.StringField({
                required: true,
                blank: false,
                initial: types[0],
                choices: types,
            }),
        };
    }

    static type: string = "";
    static changeKeys: string[] = [];
    static changePhases: ActiveEffectChangePhase[] = ["initial"];
    static changeTypes: ActiveEffectChangeType[] = ["add"];

    static defineSchemaExtension(): DataSchema {
        return {};
    }

    static isValidTarget(targetDoc: ClientDocument): boolean {
        throw new Error("Method not implemented.");
    }

    protected abstract getApplyData(): any;

    applyChange(options?: { modifyTarget?: boolean }): Record<string, any> {
        const data = this.getApplyData();

        if (options?.modifyTarget !== false && data && this.target) {
            foundry.utils.mergeObject(this.target, { [this.key]: data });
        }

        return data ? { [this.key]: data } : {};
    }

    getTargetCurrentValue(): unknown {
        return this.target ? foundry.utils.getProperty(this.target, this.key) : null;
    }

    resolveValue(processOptions?: ValueFieldResolverProcessOptions): number {
        return game.afmbe.fields.resolver.resolve(this.value, {
            processOptions,
            replacementData: game.afmbe.fields.resolver.createReplacementData({
                actor: this.parent?.actor,
                item: this.parent?.item,
                origin: this.parent?.system.origin,
            }),
        });
    }
}

interface BaseEffectChange extends ModelPropsFromSchema<EffectChangeSchema> {}

export { BaseEffectChange };
