import type { ActiveEffectTypeSchema } from "@7h3laughingman/foundry-types/client/data/_module.mjs";
import type { SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActiveEffectAFMBE, ActiveEffectChangeSchema } from ".";
import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";

type ActiveEffectType = (typeof ActiveEffectAFMBE)["BUILTIN_EFFECTS"][number]["type"];

type ActiveEffectTypeSchemaAFMBE = ActiveEffectTypeSchema;

type ActiveEffectChangeDataAFMBE = SourceFromSchema<ActiveEffectChangeSchema> & {
    effect?: ActiveEffectAFMBE;
};

// type ActiveEffectSourceAFMBE = Omit<SourceFromSchema<ActiveEffectTypeSchema>, "system"> & {
//     system: {
//         changes?: ActiveEffectChangeData[];
//     };
// };

type ActiveEffectSourceAFMBE = Omit<SourceFromSchema<ActiveEffectTypeSchemaAFMBE>, "system"> & {
    system: {
        changes?: ActiveEffectChangeDataAFMBE[];
    };
};

// type ActiveEffectSourceAFMBE = Omit<SourceFromSchema<ActiveEffectTypeSchemaAFMBE>, "system"> & {
//     system: {
//         changes?: ActiveEffectChangeDataAFMBE[];
//     };
// };

export type { ActiveEffectChangeDataAFMBE, ActiveEffectSourceAFMBE, ActiveEffectType, ActiveEffectTypeSchemaAFMBE };
