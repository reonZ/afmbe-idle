import { ClientDocument } from "@7h3laughingman/foundry-types/client/documents/abstract/client-document.mjs";
import { DataSchema } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangePhase, ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { AnyField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { EffectChangeSchema } from "@7h3laughingman/foundry-types/common/documents/active-effect.mjs";
import { ValueFieldResolverProcessOptions } from "fields";
import { ActiveEffectAFMBE, EffectChangeModelProps, EffectChangeSource } from "..";
import fields = foundry.data.fields;

abstract class BaseEffectChange<
    TDocument extends ClientDocument = ClientDocument,
    TChangeKey extends string = string,
    TSchemaExtension extends DataSchema = DataSchema,
    TSchema extends EffectChangeSchema & TSchemaExtension = EffectChangeSchema & TSchemaExtension,
    TSourceData extends EffectChangeSource<TSchemaExtension> = EffectChangeSource<TSchemaExtension>,
> extends foundry.abstract.DataModel<ActiveEffectAFMBE, TSchema> {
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
            value: new fields.StringField({
                required: true,
                nullable: false,
                blank: true,
                trim: true,
                initial: "",
            }) as unknown as AnyField,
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

    protected abstract getApplyData(current: unknown): any;

    applyChange(target: ClientDocument, options?: { modifyTarget?: boolean }): Record<string, any> {
        const current = foundry.utils.getProperty(target, this.key);
        const data = this.getApplyData(current);

        if (options?.modifyTarget !== false && data && target) {
            foundry.utils.mergeObject(target, { [this.key]: data });
        }

        return data ? { [this.key]: data } : {};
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

interface BaseEffectChange extends EffectChangeModelProps<{}> {}

export { BaseEffectChange };
