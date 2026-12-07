import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActiveEffectAFMBE } from ".";
import { ActiveEffectTypeSchemaAFMBE } from ".";

class ActiveEffectTypeDataModelAFMBE<TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE> extends foundry.data
    .ActiveEffectTypeDataModel<TParent, ActiveEffectTypeSchemaAFMBE> {
    // static defineSchema(): ActiveEffectTypeSchemaAFMBE {
    //     return {
    //         ...super.defineSchema(),
    //         origin: new fields.SchemaField({
    //             actor: new fields.DocumentUUIDField({
    //                 type: "Actor",
    //             }),
    //             item: new fields.DocumentUUIDField({
    //                 type: "Item",
    //             }),
    //             token: new fields.DocumentUUIDField({
    //                 type: "Token",
    //             }),
    //         }),
    //     };
    // }
}

interface ActiveEffectTypeDataModelAFMBE<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ModelPropsFromSchema<ActiveEffectTypeSchemaAFMBE> {}

export { ActiveEffectTypeDataModelAFMBE };
