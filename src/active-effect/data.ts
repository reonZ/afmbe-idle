import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActiveEffectAFMBE } from ".";
import { ActiveEffectTypeSchemaAFMBE } from ".";

class ActiveEffectTypeDataModelAFMBE<TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE> extends foundry.data
    .ActiveEffectTypeDataModel<TParent, ActiveEffectTypeSchemaAFMBE> {}

interface ActiveEffectTypeDataModelAFMBE<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ModelPropsFromSchema<ActiveEffectTypeSchemaAFMBE> {}

export { ActiveEffectTypeDataModelAFMBE };
